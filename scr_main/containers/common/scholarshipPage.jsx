import React from 'react';
import Analytics from 'Utils/analytics';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';

if (!EnvUtils.isServer()) {
	require('Less/common/scholarship.less');
}

class ScholarshipPage extends React.PureComponent {
	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.SCHOLARSHIP_PAGE,
		});
	}
	render() {
		/* eslint-disable max-len */
		return (
			<div className='scholarship-page'>
				<h1>Headout’s $1000 Scholarship for the next Young Shapers</h1>
				<p>
					As the world moves towards the future with a rate of
					advancement unlike one we have experienced before, the next
					young age of world-shapers have started making their impact
					on our lives and the lives of those who are yet to come. Are
					you a high school student or young undergraduate with a
					burning ambition and desire to change the world? Will you be
					making a lasting impact?
				</p>
				<p>
					Each year, Headout offers a $1000 scholarship to one student
					who can showcase their talent as a Young Shaper. All
					students, irrespective of nationality are eligible to
					Headout’s scholarship. To apply for Headout’s Young Shaper
					Scholarship, ensure that you meet the following guidelines:
				</p>
				<ul>
					<li>Are of the age 21 and below</li>
					<li>Should be beginning their academic career in 2017</li>
					<li>Must have achieved high academic achievement</li>
					<li>
						Has demonstrated determination and persistence in
						pursuit of their goals
					</li>
				</ul>
				<p>
					If you meet this criteria and wish to apply for Headout’s
					Young Shaper Scholarship, then please write back to us with
					a 1000 word essay on any one of the following topics:
				</p>
				<ul>
					<li>
						The impact of social networking on current human
						interactions and it’s future in the next 30 years.
					</li>
					<li>
						Can education online be on par to face-to-face education
						with a tutor?
					</li>
					<li>Is a pursuit of long life and immortality ethical?</li>
				</ul>
				<p>Essay Submission Guidelines:</p>
				<ul>
					<li>The essay should be preferably in a PDF format.</li>
					<li>
						The deadline for the essay submission is 31st August
						2017.
					</li>
					<li>
						Please email us your essay submission
						at:scholarship@headout.com
					</li>
				</ul>
			</div>
		);
	}
}

export const getTitle = () =>
	"Headout's $1000 Scholarship for the next Young Shapers";
export const getMetaDescription = () =>
	"Headout offers a $1000 scholarship to one student who can showcase their talent as a Young Shaper. All students, irrespective of nationality are eligible to Headout's scholarship";
export const getCanonicalUrl = () =>
	`${UrlUtils.getBaseUrl()}/college-scholarship`;
/* eslint-enable max-len */

export default ScholarshipPage;
