import React from 'react';
import Link from 'next/link';

class AboutUsJob extends React.Component {
	shouldComponentUpdate() {
		return false;
	}

	onJobsClick = () => {
		// Can send Analytics Events
	};

	componentName = 'aboutUsJob';

	render() {
		return (
			<div className='jobs-wrapper'>
				<h3 className='jobs-title'>Join our Team</h3>
				<p className='jobs-content'>
					We are building the future of how we experience our cities.
					We're on a mission to make traveling more fun & spontaneous.
				</p>
				<div className='jobs-link-wrapper'>
					<Link
						className='jobs-link'
						href={'/careers'}
						onClick={this.onJobsClick()}
						target='_blank'
						rel='noopener noreferrer'
					>
						<a className='jobs-link'>
							<div className='show-more'>
								<span>See our Job Openings</span>
							</div>
						</a>
					</Link>
				</div>
				<p className='jobs-content'>
					Explore more about life at Headout on{' '}
					<strong>Glassdoor</strong>
				</p>
			</div>
		);
	}
}

export default AboutUsJob;
