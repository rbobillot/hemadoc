# Changelog

## [0.19.0](https://github.com/rbobillot/hemadoc/compare/v0.18.0...v0.19.0) (2026-12-28)


### Features

* find a heading in any case, and a page whose name has an extension ([#194](https://github.com/rbobillot/hemadoc/issues/194)) ([21b2743](https://github.com/rbobillot/hemadoc/commit/21b2743ff261fc436e5740c60d5fb60938049c34))


### Bug Fixes

* lists as high as other controls, and links into a closed fold, in Safari ([#196](https://github.com/rbobillot/hemadoc/issues/196)) ([e6c390c](https://github.com/rbobillot/hemadoc/commit/e6c390c0d46cc222a87d0025ef2ea2684030b6f3))

## [0.18.0](https://github.com/rbobillot/hemadoc/compare/v0.17.0...v0.18.0) (2026-12-28)


### Features

* draw footnotes as GitHub does ([#188](https://github.com/rbobillot/hemadoc/issues/188)) ([56a6f84](https://github.com/rbobillot/hemadoc/commit/56a6f848aa36afb2236f5399a21a050c63c01b50))
* open pages that a GitHub wiki links without .md, and start at Home.md ([#190](https://github.com/rbobillot/hemadoc/issues/190)) ([9431db9](https://github.com/rbobillot/hemadoc/commit/9431db94b851ea5205ea28161975bdd33569d180))
* show pictures by name, and read a GitHub wiki without configuration ([#191](https://github.com/rbobillot/hemadoc/issues/191)) ([c253213](https://github.com/rbobillot/hemadoc/commit/c253213f6ce9a7c41f448daf51a0575ad79374c8))

## [0.17.0](https://github.com/rbobillot/hemadoc/compare/v0.16.0...v0.17.0) (2026-12-28)


### Features

* search and read the docs over MCP ([#179](https://github.com/rbobillot/hemadoc/issues/179)) ([23cd65f](https://github.com/rbobillot/hemadoc/commit/23cd65f299efdecb2320aeae40609821de5c2855))

## [0.16.0](https://github.com/rbobillot/hemadoc/compare/v0.15.0...v0.16.0) (2026-12-28)


### Features

* search a long list of links, such as an awesome list ([#173](https://github.com/rbobillot/hemadoc/issues/173)) ([870cdca](https://github.com/rbobillot/hemadoc/commit/870cdca0be10af0342c596c74ab83bcd77520487))
* show stars and dates in an awesome list, sort by them, and search its tables ([#176](https://github.com/rbobillot/hemadoc/issues/176)) ([26219c4](https://github.com/rbobillot/hemadoc/commit/26219c45a43f24a79c1e0b20b379fe049dd52894))


### Bug Fixes

* keep the facts of a row with a table in it, and search a fold with a heading ([#178](https://github.com/rbobillot/hemadoc/issues/178)) ([8f675ca](https://github.com/rbobillot/hemadoc/commit/8f675ca3adb1cdb43ac24e0fe5a5ab1bbbc23593))

## [0.15.0](https://github.com/rbobillot/hemadoc/compare/v0.14.0...v0.15.0) (2026-12-27)


### Features

* add a playground whose engine the project writes ([#169](https://github.com/rbobillot/hemadoc/issues/169)) ([50d064a](https://github.com/rbobillot/hemadoc/commit/50d064a9c7439753f87421f6953cec31d85a537e))
* check a hemadoc.toml in our own docs, and an engine for each language ([#171](https://github.com/rbobillot/hemadoc/issues/171)) ([5561898](https://github.com/rbobillot/hemadoc/commit/55618981c0554e0b2e756c7f24f483aff2c49576)), refs [#145](https://github.com/rbobillot/hemadoc/issues/145)

## [0.14.0](https://github.com/rbobillot/hemadoc/compare/v0.13.0...v0.14.0) (2026-12-27)


### Features

* draw Mermaid blocks during the build ([#166](https://github.com/rbobillot/hemadoc/issues/166)) ([272336d](https://github.com/rbobillot/hemadoc/commit/272336d31076d48366aeb1fb6a83c29e0faaa78c))

## [0.13.0](https://github.com/rbobillot/hemadoc/compare/v0.12.0...v0.13.0) (2026-12-27)


### Features

* add plugins from a folder of the project ([#163](https://github.com/rbobillot/hemadoc/issues/163)) ([a220134](https://github.com/rbobillot/hemadoc/commit/a2201347b52091994e53140b941e5e4e59fec35a))
* add tabs and charts as built-in plugins ([#159](https://github.com/rbobillot/hemadoc/issues/159)) ([6f7f47e](https://github.com/rbobillot/hemadoc/commit/6f7f47e1804a2823b04c0ce3cfcf3f1055bef561))


### Bug Fixes

* keep "Skip to content" off the paper ([#161](https://github.com/rbobillot/hemadoc/issues/161)) ([b1ae469](https://github.com/rbobillot/hemadoc/commit/b1ae469f30b6bff34644e5397cd55c242a047052))

## [0.12.0](https://github.com/rbobillot/hemadoc/compare/v0.11.0...v0.12.0) (2026-12-27)


### Features

* add your own banner, footer and text after an article ([#154](https://github.com/rbobillot/hemadoc/issues/154)) ([4bfdd97](https://github.com/rbobillot/hemadoc/commit/4bfdd979840c3bb0b4df78e6efcfaa2f214a4672)), refs [#114](https://github.com/rbobillot/hemadoc/issues/114)


### Bug Fixes

* give warnings, cautions and important alerts their own colour ([#152](https://github.com/rbobillot/hemadoc/issues/152)) ([ea2e1c9](https://github.com/rbobillot/hemadoc/commit/ea2e1c9bfbc0ccc1e829895ed8c81b1bc73392f6)), refs [#151](https://github.com/rbobillot/hemadoc/issues/151)
* refuse a web address without // after the scheme ([#156](https://github.com/rbobillot/hemadoc/issues/156)) ([d45db59](https://github.com/rbobillot/hemadoc/commit/d45db593f31b429712e2a5a65f9ad055ea437095)), refs [#150](https://github.com/rbobillot/hemadoc/issues/150)

## [0.11.0](https://github.com/rbobillot/hemadoc/compare/v0.10.0...v0.11.0) (2026-12-26)


### ⚠ BREAKING CHANGES

* with the preset `grove` or `paper`, a build no longer writes `content.json`. A theme that runs after `hemadoc build` with a preset, or a program that reads the file from the published site, needs `publish = true` under `[content]` in `hemadoc.toml`.

### Features

* leave content.json out of a site drawn by a preset ([#138](https://github.com/rbobillot/hemadoc/issues/138)) ([dc8cb60](https://github.com/rbobillot/hemadoc/commit/dc8cb609435b8eba4805a100d563364f136f4d55))
* link a snippet that was adapted from its code ([#137](https://github.com/rbobillot/hemadoc/issues/137)) ([bb3b075](https://github.com/rbobillot/hemadoc/commit/bb3b0751ff1396788060f3416487706f1d2d38fe)), refs [#90](https://github.com/rbobillot/hemadoc/issues/90)
* require a source for snippets ([#141](https://github.com/rbobillot/hemadoc/issues/141)) ([ff927b8](https://github.com/rbobillot/hemadoc/commit/ff927b87348d1fc47d338fe9bf592529d6eb6b7e)), refs [#90](https://github.com/rbobillot/hemadoc/issues/90)
* teach the skill to answer questions from the docs ([#139](https://github.com/rbobillot/hemadoc/issues/139)) ([4837f04](https://github.com/rbobillot/hemadoc/commit/4837f0471386bf0596238c74d3031ead2e97df49)), refs [#23](https://github.com/rbobillot/hemadoc/issues/23)

## [0.10.0](https://github.com/rbobillot/hemadoc/compare/v0.9.1...v0.10.0) (2026-12-26)


### ⚠ BREAKING CHANGES

* a page can stand only once in a `[[navigation]]` section. A menu that lists one twice stops the build and names the page. The same page in two sections still works.
* headings with an image, an HTML tag, a line break or double spaces have the anchor GitHub gives them. `## <img> Features` was `#features` and is `#-features`. Links from outside to the old anchor open the top of the page; `hemadoc check` reports the ones in your repository.

### Bug Fixes

* answer a request that arrives during a slow build ([#132](https://github.com/rbobillot/hemadoc/issues/132)) ([ac6dd78](https://github.com/rbobillot/hemadoc/commit/ac6dd781ae9b413627e081a45ac6fa0480de7563))
* give every heading the anchor GitHub gives it ([#127](https://github.com/rbobillot/hemadoc/issues/127)) ([d0f588c](https://github.com/rbobillot/hemadoc/commit/d0f588c344ddd53c6f3f7d01c81c1871a0d07902)), refs [#109](https://github.com/rbobillot/hemadoc/issues/109)
* list a page once per section, and find menu pages by key ([#128](https://github.com/rbobillot/hemadoc/issues/128)) ([dc83816](https://github.com/rbobillot/hemadoc/commit/dc83816df3012edb182fd7c32164a323885a4b2b)), refs [#95](https://github.com/rbobillot/hemadoc/issues/95)
* open a link that is followed during a slow build ([#134](https://github.com/rbobillot/hemadoc/issues/134)) ([89f28d8](https://github.com/rbobillot/hemadoc/commit/89f28d87e00de4cba3a4011c53c8e6df48021ff5)), refs [#133](https://github.com/rbobillot/hemadoc/issues/133)

## [0.9.1](https://github.com/rbobillot/hemadoc/compare/v0.9.0...v0.9.1) (2026-12-26)


### Bug Fixes

* limit what the headings and code blocks of one page cost ([#124](https://github.com/rbobillot/hemadoc/issues/124)) ([5de949d](https://github.com/rbobillot/hemadoc/commit/5de949dda95153c34f6794e4e2156bf167f56ac4))


### Performance Improvements

* build with half the memory ([#122](https://github.com/rbobillot/hemadoc/issues/122)) ([dd2f161](https://github.com/rbobillot/hemadoc/commit/dd2f161a136488c209ec9a91c04f4770503344f2))

## [0.9.0](https://github.com/rbobillot/hemadoc/compare/v0.8.0...v0.9.0) (2026-12-25)


### Features

* preview any built site with hemadoc preview ([#119](https://github.com/rbobillot/hemadoc/issues/119)) ([422ec08](https://github.com/rbobillot/hemadoc/commit/422ec08f3f1a34b40cbc1e1fb0f27915487fef9b)), refs [#118](https://github.com/rbobillot/hemadoc/issues/118)

## [0.8.0](https://github.com/rbobillot/hemadoc/compare/v0.7.0...v0.8.0) (2026-12-25)


### Features

* publish a repository's own scripts on request ([#115](https://github.com/rbobillot/hemadoc/issues/115)) ([5463aa6](https://github.com/rbobillot/hemadoc/commit/5463aa6a20863a34c7dbc23724dcb7ee19c8c663)), refs [#91](https://github.com/rbobillot/hemadoc/issues/91)

## [0.7.0](https://github.com/rbobillot/hemadoc/compare/v0.6.0...v0.7.0) (2026-12-25)


### Features

* give themes the folds of a page ([#108](https://github.com/rbobillot/hemadoc/issues/108)) ([07d1aed](https://github.com/rbobillot/hemadoc/commit/07d1aed0c74f1edcb1ecc739cfd384a5f5a683f8)), refs [#89](https://github.com/rbobillot/hemadoc/issues/89)
* give themes the parts of a page ([#105](https://github.com/rbobillot/hemadoc/issues/105)) ([d6d857b](https://github.com/rbobillot/hemadoc/commit/d6d857b65c88f66ad0ef07a1dbb6707ade3f78b0)), refs [#89](https://github.com/rbobillot/hemadoc/issues/89)


### Bug Fixes

* check source files against the commit without reading it again ([#106](https://github.com/rbobillot/hemadoc/issues/106)) ([669ab22](https://github.com/rbobillot/hemadoc/commit/669ab228df24c3084ec0aa75f4473f7a8cfaaa78)), refs [#104](https://github.com/rbobillot/hemadoc/issues/104)

## [0.6.0](https://github.com/rbobillot/hemadoc/compare/v0.5.0...v0.6.0) (2026-12-24)


### Features

* give menu entries labels, icons and groups ([#93](https://github.com/rbobillot/hemadoc/issues/93)) ([1a6cda5](https://github.com/rbobillot/hemadoc/commit/1a6cda50e7609b2a7f624544f8cf401a56c8817e)), refs [#87](https://github.com/rbobillot/hemadoc/issues/87)
* keep class and data attributes on request ([#94](https://github.com/rbobillot/hemadoc/issues/94)) ([1352178](https://github.com/rbobillot/hemadoc/commit/1352178245240b160bf769b5ef2ee886f4591fde)), refs [#88](https://github.com/rbobillot/hemadoc/issues/88)
* read generated Markdown in place of tracked pages ([#98](https://github.com/rbobillot/hemadoc/issues/98)) ([abb61d0](https://github.com/rbobillot/hemadoc/commit/abb61d0b4856b931edbff581185063c23ad8bc7d)), refs [#86](https://github.com/rbobillot/hemadoc/issues/86)


### Bug Fixes

* draw code cards in the example themes that an article can't imitate ([#99](https://github.com/rbobillot/hemadoc/issues/99)) ([c337ce8](https://github.com/rbobillot/hemadoc/commit/c337ce88600ffee4247475c7074fb65d85048501)), refs [#92](https://github.com/rbobillot/hemadoc/issues/92)
* keep an author's link from wrapping a code card ([#100](https://github.com/rbobillot/hemadoc/issues/100)) ([0739ad8](https://github.com/rbobillot/hemadoc/commit/0739ad805d860320597ca18c763cf11d40a62ca0)), refs [#97](https://github.com/rbobillot/hemadoc/issues/97)

## [0.5.0](https://github.com/rbobillot/hemadoc/compare/v0.4.0...v0.5.0) (2026-12-24)


### Features

* leave Obsidian comments out of the site ([#83](https://github.com/rbobillot/hemadoc/issues/83)) ([f9797ae](https://github.com/rbobillot/hemadoc/commit/f9797ae4897dde1f66564bcfd30e0502f2824424))

## [0.4.0](https://github.com/rbobillot/hemadoc/compare/v0.3.3...v0.4.0) (2026-12-24)


### Features

* open pages by name with [[page]] links ([#79](https://github.com/rbobillot/hemadoc/issues/79)) ([4a1760c](https://github.com/rbobillot/hemadoc/commit/4a1760c6f5b99b8f817aa62568ab11d282866edd))


### Bug Fixes

* keep pages readable in browsers without light-dark() ([#78](https://github.com/rbobillot/hemadoc/issues/78)) ([ca883f3](https://github.com/rbobillot/hemadoc/commit/ca883f3cc84f760f0e41abaab7a0e95479def90e))

## [0.3.3](https://github.com/rbobillot/hemadoc/compare/v0.3.2...v0.3.3) (2026-12-23)


### Bug Fixes

* keep a list whole after an empty item ([#74](https://github.com/rbobillot/hemadoc/issues/74)) ([352257f](https://github.com/rbobillot/hemadoc/commit/352257f5ed3c81985616bb6c586a4bc08fefe4d9))

## [0.3.2](https://github.com/rbobillot/hemadoc/compare/v0.3.1...v0.3.2) (2026-12-23)


### Bug Fixes

* find output paths that differ only in Unicode form before writing ([#68](https://github.com/rbobillot/hemadoc/issues/68)) ([55e8f41](https://github.com/rbobillot/hemadoc/commit/55e8f410807befd6216ca425fadb8b223a8cdb39)), refs [#53](https://github.com/rbobillot/hemadoc/issues/53)
* publish images of dot folders where GitHub Pages keeps them ([#66](https://github.com/rbobillot/hemadoc/issues/66)) ([dd2fd64](https://github.com/rbobillot/hemadoc/commit/dd2fd64ee0a6bd7ae8fe170f4e1cfec7cd2119ee)), refs [#46](https://github.com/rbobillot/hemadoc/issues/46)

## [0.3.1](https://github.com/rbobillot/hemadoc/compare/v0.3.0...v0.3.1) (2026-12-23)


### Bug Fixes

* build the Linux binaries to run with glibc 2.34, as the README says ([#69](https://github.com/rbobillot/hemadoc/issues/69)) ([2e555e5](https://github.com/rbobillot/hemadoc/commit/2e555e5847022e00bc1126c44d4dde2360362fb0))

## [0.3.0](https://github.com/rbobillot/hemadoc/compare/v0.2.1...v0.3.0) (2026-12-23)


### Features

* attach ready-made binaries to each release ([#65](https://github.com/rbobillot/hemadoc/issues/65)) ([808fd1b](https://github.com/rbobillot/hemadoc/commit/808fd1b3976f5a5d3faf759ab61be2901e969f6b)), refs [#63](https://github.com/rbobillot/hemadoc/issues/63)

## [0.2.1](https://github.com/rbobillot/hemadoc/compare/v0.2.0...v0.2.1) (2026-12-23)


### Bug Fixes

* close the search with Escape in Safari, and run the site test there ([#60](https://github.com/rbobillot/hemadoc/issues/60)) ([26538d7](https://github.com/rbobillot/hemadoc/commit/26538d714a6a79b17a64cb746d066dcc6c2a7abf))

## [0.2.0](https://github.com/rbobillot/hemadoc/compare/v0.1.0...v0.2.0) (2026-12-23)


### Features

* copy a page for your own agent ([#55](https://github.com/rbobillot/hemadoc/issues/55)) ([f95bca5](https://github.com/rbobillot/hemadoc/commit/f95bca58ff210d03b9fc6f97aa6c7b5bcb7413f2))
* hint at pages older than the code they link to in hemadoc check ([#54](https://github.com/rbobillot/hemadoc/issues/54)) ([0fcd21f](https://github.com/rbobillot/hemadoc/commit/0fcd21f71c6514c7013247ced9cbe7975d2e64ce))
* run your own theme in serve, with TypeScript and Blood examples ([#49](https://github.com/rbobillot/hemadoc/issues/49)) ([bf39219](https://github.com/rbobillot/hemadoc/commit/bf3921975a09c0672a61d7c060a3fe0f996d93f5))
* write a knowledge graph of the docs for agents ([#47](https://github.com/rbobillot/hemadoc/issues/47)) ([4d4a49b](https://github.com/rbobillot/hemadoc/commit/4d4a49b5a141bfe8cbaf7e3ef475aed1b65290d9))


### Bug Fixes

* treat output paths that differ only in case as one path ([#52](https://github.com/rbobillot/hemadoc/issues/52)) ([924064d](https://github.com/rbobillot/hemadoc/commit/924064db08231abeaa05b02b1d61866d5e115bd3))

## [0.1.0](https://github.com/rbobillot/hemadoc/compare/v0.0.2...v0.1.0) (2026-12-23)


### Features

* add a skill that lets agents set up and use hemadoc ([#43](https://github.com/rbobillot/hemadoc/issues/43)) ([ec71617](https://github.com/rbobillot/hemadoc/commit/ec71617f7b22596aefe292cfb29966a025ef7b94))

## [0.0.2](https://github.com/rbobillot/hemadoc/compare/v0.0.1...v0.0.2) (2026-12-23)


### Features

* publish the Docker image and use it in the action ([#39](https://github.com/rbobillot/hemadoc/issues/39)) ([3e78720](https://github.com/rbobillot/hemadoc/commit/3e78720ab789191116939458639cd9625d8176c5))
