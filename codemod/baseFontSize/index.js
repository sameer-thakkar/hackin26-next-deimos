module.exports = function (fileInfo, api) {
	const j = api.jscodeshift;
	const root = j(fileInfo.source);

	const convertRemValue = value => {
		const match = value.match(/([\d.]+)(rem|em)/);
		if (match) {
			const oldRemValue = parseFloat(match[1]);
			const newRemValue = ((oldRemValue * 10) / 16).toFixed(4);
			return value.replace(match[0], `${parseFloat(newRemValue)}rem`);
		}
		return value;
	};

	const handleConditionalExpression = expression => {
		const { consequent, alternate } = expression;

		switch (consequent.type) {
			case 'StringLiteral':
				handleStringLiterals([consequent]);
				break;
			default:
				handleProcess([consequent], [], 'conditional');
				break;
		}

		switch (alternate.type) {
			case 'StringLiteral':
				handleStringLiterals([alternate]);
				return;
			default:
				handleProcess([alternate], [], 'conditional');
				return;
		}
	};

	const handleLogicalExpression = expression => {
		const { left, right } = expression;

		handleProcess([left], [], 'logical');
		handleProcess([right], [], 'logical');
	};

	const handleCallExpression = expression => {
		const { arguments: args } = expression;
		handleProcess(args, [], 'call');
	};

	const handleQuasis = quasis => {
		quasis.forEach(quasi => {
			quasi.value.raw = quasi.value.raw.replace(
				/([\d.]+)(rem|em)/g,
				convertRemValue,
			);
			quasi.value.cooked = quasi.value.cooked.replace(
				/([\d.]+)(rem|em)/g,
				convertRemValue,
			);
		});
	};

	const handleStringLiterals = expressions => {
		expressions.forEach(expression => {
			expression.value = expression.value.replace(
				/([\d.]+)(rem|em)/g,
				convertRemValue,
			);
		});
	};

	const handleTaggedTemplateExpression = expression => {
		const { quasi } = expression;
		const { expressions } = quasi;
		// don't send quasis from tagged template expressions, as they will be handled by the parent tagged template expression
		handleProcess(expressions, [], 'tagged');
	};

	const handleTemplateLiteral = expression => {
		const { quasis, expressions } = expression;
		handleProcess(expressions, quasis, 'template');
	};

	const handleProcess = (expressions = [], quasis = [], _type) => {
		const conditionalExpressions = expressions.filter(
			expression => expression.type === 'ConditionalExpression',
		);
		const logicalExpressions = expressions.filter(
			expression => expression.type === 'LogicalExpression',
		);
		const callExpressions = expressions.filter(
			expression => expression.type === 'CallExpression',
		);
		const taggedTemplateExpressions = expressions.filter(
			expression => expression.type === 'TaggedTemplateExpression',
		);
		const stringLiterals = expressions.filter(
			expression => expression.type === 'StringLiteral',
		);
		const templateLiterals = expressions.filter(
			expression => expression.type === 'TemplateLiteral',
		);

		conditionalExpressions.forEach(expression => {
			handleConditionalExpression(expression);
		});
		logicalExpressions.forEach(expression => {
			handleLogicalExpression(expression);
		});
		callExpressions.forEach(expression => {
			handleCallExpression(expression);
		});
		taggedTemplateExpressions.forEach(expression => {
			handleTaggedTemplateExpression(expression);
		});
		templateLiterals.forEach(expression => {
			handleTemplateLiteral(expression);
		});
		handleStringLiterals(stringLiterals);
		handleQuasis(quasis);
	};

	root.find(j.TaggedTemplateExpression).forEach(path => {
		const value = path.value;
		const quasi = value.quasi;
		let { quasis, expressions } = quasi;
		expressions = quasi.expressions.filter(expression => !!expression.body);
		const actualExpressions = expressions.map(
			expression => expression.body,
		);

		handleProcess(actualExpressions, quasis);
	});

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
};
