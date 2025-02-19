#!/bin/bash

pnpm jscodeshift pages/ --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

pnpm jscodeshift pages/ --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js

pnpm jscodeshift src/components --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

pnpm jscodeshift src/components --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js

pnpm jscodeshift src/containers --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

pnpm jscodeshift src/containers --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer
