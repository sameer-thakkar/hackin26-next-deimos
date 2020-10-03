#!/bin/bash

yarn jscodeshift pages/ --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

yarn jscodeshift pages/ --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js

yarn jscodeshift src/components --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

yarn jscodeshift src/components --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js

yarn jscodeshift src/containers --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js

yarn jscodeshift src/containers --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer
