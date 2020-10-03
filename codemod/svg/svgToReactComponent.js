// yarn svgr  --config-file codemod/svg/svgToReactComponent.js public/static/svg/ --out-dir src/assets/svg

const svgTemplate = (
	{ template },
	opts,
	{ imports, componentName, props, jsx, exports },
) => {
	const typeScriptTpl = template.smart({ plugins: ['jsx', 'typescript'] });
	return typeScriptTpl.ast`
	${imports};
		const ${componentName} = (props: React.SVGProps<SVGSVGElement>) => ${jsx};
	${exports};
  `;
};

module.exports = {
	filenameCase: 'camel',
	typescript: true,
	svgo: false,
	template: svgTemplate,
};
