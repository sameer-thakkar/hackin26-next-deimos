# Next Deimos [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=headout_next-deimos&metric=coverage&token=7fc29bf7ec08d9bdeeedffbd0a30ded66a4b4341)](https://sonarcloud.io/summary/new_code?id=headout_next-deimos)

[![semantic-release](https://img.shields.io/badge/%20%20%F0%9F%93%A6%F0%9F%9A%80-semantic--release-e10079.svg)](https://github.com/semantic-release/semantic-release)

Next Deimos is Headout's web frontend, built with [Next.js](https://nextjs.org/)

## Prerequisites

To run `next-deimos`, you need

-   A working copy of `node` (>=20.17.0). To install different versions of node, use [nvm](https://github.com/nvm-sh/nvm) on `bash/zsh` or [fish-nvm](https://github.com/jorgebucaran/fish-nvm) on `fish`
-   `pnpm`. See [Installing pnpm](https://pnpm.io/installation)

### Installing Dependencies

Please use `pnpm` and **NOT** `npm` or `yarn`.

```
$ pnpm install
```

> **Helpful Tip (hopefully)**
>
> If you are getting any errors related to permission issues with aer ( or any other modules ) during this step, see [this slack thread](https://headout.slack.com/archives/C2D26M866/p1721379884040949)

### Environment Variables

Add an `.env.development` file with the following content to the root of the repository

```
NEXT_PUBLIC_BASE_URL = 'https://www.headout.com'
NEXT_PUBLIC_BASE_HOST = 'www.headout.com'
NEXT_PUBLIC_API_BASE_URL = 'https://www.headout.com'
NEXT_PUBLIC_API_CDN_BASE_URL = 'https://api.headout.com'
NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS = 'https://api-ho.headout.com'
NEXT_PUBLIC_API_CDN_BASE_URL_SEARCH = 'https://search.headout.com'
NEXT_PUBLIC_API_BASE_URL_INTERNAL = 'https://www.headout.com'
NEXT_PUBLIC_CDN_BASE_URL = 'https://assets-web.headout.com'
NEXT_PUBLIC_NODE_ENV = 'development'
ALT_CANCEL_SLACK_BOT_TOKEN = ''
ZENDESK_API_TOKEN = ''
NEXT_PUBLIC_DEV_H_AT_TOKEN = ''
```

Note:

1. Take `ALT_CANCEL_SLACK_BOT_TOKEN` and `ZENDESK_API_TOKEN` from #passwords slack channel.
2. `NEXT_PUBLIC_DEV_H_AT_TOKEN` set tokens, currently used in aqua for development.
3. Create a `.npmrc` file in the root folder, this will give you permissions to download private packages like aer/eevee/espeon, etc. Get the auth token from any dev.

```
registry=https://registry.yarnpkg.com/	

@headout:registry=https://npm.pkg.github.com	
//npm.pkg.github.com/:_authToken={NPM_AUTH_TOKEN}
always-auth=true
node-linker=hoisted
```


NPM `build` and `dev` targets are auto set to configure environment variables depending on the `APP_ENV` env variable provided. It generates a new `.env.local` locally that is hard-linked to the relevant env file.
Mapping of `.env.local` to target env files:

1. `APP_ENV=test` -> .env.test
2. `APP_ENV=stage` -> .env.stage
3. `APP_ENV=production` -> .env.production
4. Missing `APP_ENV` or `APP_ENV=development` -> .env.development


## Starting dev server

Sets `APP_ENV=development` and `NODE_ENV=development`.

```
$ pnpm dev
```

## Local build testing

By default, assumes `APP_ENV=development`. Provide environment variable `APP_ENV` with one of the above values to configure the environment.
Also sets `NODE_ENV=production`.

```
$ pnpm build && pnpm start
```

*Note*:
1. As we use the `assetPrefix` option in next config, you will need to comment it out locally in order to point your production build to the correct assets. Do this before running `pnpm build`.

## Deployment

Deployments are handled via nimbus for all environments (Prod, test, ODEs).

## Release Process 
1. Need to have QA Approved label if the PR is QA'ed and good to go
2. In case of QA-skip , mandatory to have test deimos regression report attached and reviewed on the same PR
   Steps To run the deimos regression on test env :
   - Go to https://github.com/headout/celium/actions/workflows/ui-test-workflow.yaml
   - Run the workflow according to the attached parameters
     ![Untitled 3](https://github.com/user-attachments/assets/18044e10-bb3f-4c06-9f64-4e129acb6427)
   - Verify the report linked at the bottom once test run is complete
     
## Contributing

-   Clone
-   Create a `<type>-` prefixed branch where `<type>` is a type from the below list
-   Make a pull request
-   Squash and merge to `master` and appropriate release branches (`release-<tag>`)

We follow the conventional commit message spec. It's recommended that you read more about it below or on [conventionalcommits.org](https://www.conventionalcommits.org/).

If you don't want to read up on this (not recommended), you can directly use the `pnpm commit` script which will take care of following the conventional commits spec for your commit messages.

Basically, the commit messages should be of the following form:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types include and are limited to:
| Type | Version Bump | Description and used for |
| :----: | :---: |-----------------------|
| feat | minor | New features |
| fix | patch | Fixing bugs |
| revert | patch | Reverting commits |
| perf | patch | Performance improvements |
| refactor | patch | Refactoring code without changing functionality |
| build | patch | Build-system changes (deps, webpack, etc.) |
| chore | patch | General chores like version bump, merges, etc |
| ci | patch | CI/CD related changes |
| docs | none | Documentation |
| test | none | Adding/improving tests |
| style | none | Code-style, formatting, white-space, etc |

-   !: A commit that appends a `!` after the type/scope, introduces a breaking API change. A BREAKING CHANGE can be part of commits of any type and introduces a major version bump.
-   A scope of `norelease` with any commit message type will not bump a release version.

Before commits are made, pre-commit hooks run `eslint` & `commitlint` to ensure code consistency.

In case of issues, please report on [JIRA](https://headout.atlassian.net).
