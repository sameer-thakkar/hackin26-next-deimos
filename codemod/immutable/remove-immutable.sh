#!/bin/bash

#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGet.js
#
#
#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeGetIn.js
#
#
#
#
#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHas.js
#
#
#
#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeHasIn.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeHasIn.js


#
#
#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeImportStatement.js
#
#
#
#
#
#yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js
#
#


yarn jscodeshift pages/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

yarn jscodeshift pages/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

yarn jscodeshift src/ --extensions=js,jsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js

yarn jscodeshift src/ --extensions=ts,tsx --parser=babylon --transform codemod/immutable/removeObjectProperties.js



