1. Convert all `.svg` files to react components with the help of `svgToReactComponent.js`
    * `yarn svgr --config-file codemod/svg/svgToReactComponent.js public/static/svg/ --out-dir src/assets/svg`
2. Use the `svgSymbolTransformer` `jscodeshift` transform to replace symbols in the svg react components with a react functional component that exports the corresponding symbol without the `id` attribute
    * `yarn jscodeshift src/assets/svg --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/svg/svgSymbolTransformer.js`
3. Finally, use the `embedSvgTransformer` jscodeshift transform to find all usages of `EmbedSvg` and replace them with the corresponding svg react component we created with steps 1 and 2.
    * `yarn jscodeshift src/components --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js`
    * PS: `src/components` should be replaced with wherever we want to use this transform. Examples can be `src/components`, `pages`, `src/containers`, etc.
