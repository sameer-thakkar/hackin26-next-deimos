#!/bin/bash

#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#
#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#
#
#
#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#
#
#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHasIn.js


#
#
#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#
#
#
#
#pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#


pnpm jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

pnpm jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

pnpm jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

pnpm jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js



