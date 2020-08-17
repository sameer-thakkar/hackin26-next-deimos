# Next Deimos
Next Deimos is Headout's web frontend, built with [Next.js](https://nextjs.org/)

## Prerequisites
To run `next-deimos`, you need

-   A working copy of `node` (>=10.13). To install different versions of node, use [nvm](https://github.com/nvm-sh/nvm) on `bash/zsh` or [fish-nvm](https://github.com/jorgebucaran/fish-nvm) on `fish`
-   `yarn`. See [Installing Yarn](https://yarnpkg.com/lang/en/docs/install/)

### Installing Dependencies
Please use `yarn` and **NOT** `npm`.

```
$ yarn
```

### Environment Variables
Add an `env.development` file with the following content to the root of the repository

```
NEXT_PUBLIC_BASE_URL = 'https://www.headout.com'
NEXT_PUBLIC_BASE_HOST = 'www.headout.com'
NEXT_PUBLIC_API_BASE_URL = 'https://www.headout.com'
NEXT_PUBLIC_API_CDN_BASE_URL = 'https://api.headout.com'
NEXT_PUBLIC_API_BASE_URL_INTERNAL = 'https://www.headout.com'
NEXT_PUBLIC_CDN_BASE_URL = 'https://assets-web.headout.com'
NEXT_PUBLIC_NODE_ENV = 'development'
```

## Starting dev server 

```
$ yarn dev
```

## Local build testing
```
$ yarn build && yarn start
```

## Deployment

See [Deployment Workflow](https://github.com/headout/deployment/wiki/Deployment-Workflow).


### Performance Checks after deploying
You can use the following commands for logging performance on our environments

```
$ yarn performanceChecks:prod   # For prod
$ yarn performanceChecks:test   # For test
$ yarn performanceChecks:stage  # For stage
```

##  Contributing
-   Clone
-   Create a `<type>-` prefixed branch where `<type>` is a type from the below list
-   Make a pull request
-   Squash and merge to `master` and appropriate release branches (`release-<tag>`)


We follow the conventional commit message spec. Please read more about it [here](https://www.conventionalcommits.org/).

Basically, the commit messages should be of the following form: 

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types include, but are not limited to:
* fix
* feat
* build
* chore
* ci
* chore
* docs
* style
* refactor
* perf
* test
* !: A commit that appends a `!` after the type/scope, introduces a breaking API change. A BREAKING CHANGE can be part of commits of any type.


Before commits are made, pre-commit hooks run `eslint` & `commitlint` to ensure code consistency.

In case of issues, please report on [JIRA](https://headout.atlassian.net).