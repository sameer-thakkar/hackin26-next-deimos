/* eslint-disable */
const { prompt } = require('enquirer');

(async function () {
	console.log(`
Please check environment is not taken before proceeding, your teammates might get 😠😠.

This tools does the following :-
1.) Post an update on Slack #pt-web.
2.) Deploy PR to env.
3.) Run checks for PR. This is necessary to merge the PR :/.

`);

	const environment = await prompt({
		type: 'select',
		name: 'name',
		initial: 'N',
		message: 'Select Environment for the PR?',
		choices: [
			{ name: 'stage', value: 'stage' },
			{ name: 'test', value: 'test' },
			{ name: 'custom', value: 'custom' },
		],
	});

	if (environment.name === 'custom') {
		console.log("Oops!! We don't support custom environment as of now.");
		return;
	}

	const options = await prompt([
		{
			type: 'confirm',
			name: 'deployed_manually',
			initial: 'N',
			message: 'Have you deployed it manually?',
		},
		{
			type: 'input',
			name: 'pr_id',
			message: "What's your Pull Request ID?",
		},
	]);

	//eslint-disable-next-line
	console.log(options);
})();
