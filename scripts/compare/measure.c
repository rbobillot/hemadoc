/* Run a command inside a container and measure it. Usage: measure RESULT LOG TIMEOUT COMMAND...
 *
 * Time: from before the fork to the end of the command, so process start is in it and the start of
 * the container is not.
 *
 * Memory: the highest `anon` + `shmem` of the container's cgroup, read every 2 ms. This is what all
 * processes of the command hold together, without the page cache that `memory.peak` counts too: a
 * build that writes 2 GB would be charged for them. A spike shorter than 2 ms can be missed, and
 * the code of the programs, mapped from disk, is not counted.
 *
 * Two other readings are recorded beside it, to check it: `rss`, the highest sum of `VmRSS` over
 * all processes, read every 10 ms, which counts mapped code and counts shared pages once for each
 * process; and `maxrss`, `ru_maxrss` of the largest single process. `memory.peak` too.
 *
 * A build that adds more than 10 GB to the disk is stopped. */
#include <ctype.h>
#include <dirent.h>
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/statvfs.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

/* The number after `name` in a cgroup file, or the number that the file holds. */
static long long field(const char *file, const char *name) {
    char text[16384], key[64];
    int fd = open(file, O_RDONLY);
    if (fd < 0) return -1;
    ssize_t n = read(fd, text, sizeof text - 1);
    close(fd);
    if (n <= 0) return -1;
    text[n] = 0;
    if (!name) return atoll(text);
    for (char *line = text; line && *line; line = strchr(line, '\n'), line = line ? line + 1 : 0) {
        long long value;
        if (sscanf(line, "%63s %lld", key, &value) == 2 && !strcmp(key, name)) return value;
    }
    return -1;
}

static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec + t.tv_nsec / 1e9;
}

/* `VmRSS` of every process of the container but this one, in bytes. */
static long long resident(void) {
    DIR *proc = opendir("/proc");
    long long sum = 0;
    if (!proc) return 0;
    for (struct dirent *entry; (entry = readdir(proc));) {
        if (!isdigit((unsigned char)entry->d_name[0]) || atoi(entry->d_name) == getpid()) continue;
        char path[300];
        snprintf(path, sizeof path, "/proc/%s/status", entry->d_name);
        long long kib = field(path, "VmRSS:");
        if (kib > 0) sum += kib * 1024;
    }
    closedir(proc);
    return sum;
}

/* Bytes in use on the disk that holds the container. */
static long long used(void) {
    struct statvfs disk;
    if (statvfs("/", &disk)) return 0;
    return (long long)(disk.f_blocks - disk.f_bfree) * disk.f_frsize;
}

int main(int argc, char **argv) {
    if (argc < 5) return 2;
    double limit = atof(argv[3]), start = now(), end;
    long long peak = 0, rss = 0, before = used();
    int status = 0, late = 0, full = 0, tick = 0;
    pid_t child = fork();
    if (child == 0) {
        int log = open(argv[2], O_WRONLY | O_CREAT | O_TRUNC, 0644);
        setpgid(0, 0);
        dup2(log, 1);
        dup2(log, 2);
        execvp(argv[4], argv + 4);
        perror(argv[4]);
        _exit(127);
    }
    for (;;) {
        long long anon = field("/sys/fs/cgroup/memory.stat", "anon");
        long long shmem = field("/sys/fs/cgroup/memory.stat", "shmem");
        if (anon < 0 || shmem < 0) {
            fprintf(stderr, "measure: no memory.stat\n");
            return 2;
        }
        if (anon + shmem > peak) peak = anon + shmem;
        if (++tick % 5 == 0) {
            long long now_resident = resident();
            if (now_resident > rss) rss = now_resident;
        }
        if (waitpid(child, &status, WNOHANG) == child) break;
        if (tick % 500 == 0 && used() - before > 10000000000LL) full = 1;
        late = now() - start > limit;
        if (late || full) {
            kill(-child, SIGKILL);
            waitpid(child, &status, 0);
            break;
        }
        struct timespec pause = {0, 2000000};
        nanosleep(&pause, 0);
    }
    end = now();
    struct rusage usage;
    getrusage(RUSAGE_CHILDREN, &usage);
    FILE *out = fopen(argv[1], "w");
    if (!out) return 2;
    fprintf(out, "{\"seconds\":%.6f,\"memory\":%lld,\"rss\":%lld,\"maxrss\":%lld,\"cgroupPeak\":%lld,\"oomKills\":%lld,\"timedOut\":%s,\"diskFull\":%s,\"exit\":%d}\n",
            end - start, peak, rss, usage.ru_maxrss * 1024LL, field("/sys/fs/cgroup/memory.peak", 0),
            field("/sys/fs/cgroup/memory.events", "oom_kill"), late ? "true" : "false", full ? "true" : "false",
            WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status));
    fclose(out);
    return 0;
}
