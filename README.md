# Next Deimos

Next Deimos is the pre boooking flow frontend web application where users on the browsers and mobile web
can interact.

## Prerequisites

To run `next-deimos`, you need

-   A working copy of `node` (>=6.0)  and `yarn`

### Installing Dependencies

`yarn` is the package manager and **NOT** `npm`.

To install, see [Installing Yarn](https://yarnpkg.com/lang/en/docs/install/).

```
$ yarn
```
### Starting the server

```
$ yarn dev
```

### Syncing Deimos into next-deimos

Checkout to a new branch ``ft-with-deimos-as-submodule``. 
This branch has deimos repo as a submodule. 

After Checkout initialze the submodule using 
```
git submodule update --init --recursive
```

### Performance Checks after deploying

```
$ yarn performanceChecks:prod # For logging performance on prod
$ yarn performanceChecks:test # For logging performance on test
$ yarn performanceChecks:stage # For logging performance on stage
```

## Deployment

See [Deployment Workflow](https://github.com/headout/deployment/wiki/Deployment-Workflow).

## Contributing

-   Clone
-   Create a `ft-` prefixed branch for new features and `fx-` prefixed for bug fixes
-   Send a PR
-   Merge to `master` and appropriate release branches (`release-<tag>`)

Before commits are made, Pre-Commit hook runs ESLint to ensure code quality.

In case of issues, please report [here](https://headout.atlassian.net).