import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

const JobsWrapper = styled.div`
	.jobs-title {
		margin: 70px 0 30px;
		font-weight: 600;
		font-size: 3.6em !important;
	}

	.jobs-content {
		font-size: 2em;
		color: gray;
		max-width: 700px;
		display: inline-block;
		margin: 0;
	}

	.jobs-link-wrapper {
		.jobs-link {
			font-size: 1em;
			text-decoration: none;

			.show-more {
				padding: 1.25em;
				margin: 4em auto;
				display: inline-block;

				span {
					font-size: 1.4em !important;
					font-weight: 500;
				}
			}
		}
	}
`;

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
			<JobsWrapper className='jobs-wrapper'>
				<h3 className='jobs-title'>Join our Team</h3>
				<p className='jobs-content'>
					We are building the future of how we experience our cities.
					We're on a mission to make traveling more fun & spontaneous.
				</p>
				<div className='jobs-link-wrapper'>
					<Link
						className='jobs-link'
						href={'/careers'}
						// @ts-expect-error TS(2322): Type 'void' is not assignable to type '((e: any) =... Remove this comment to see the full error message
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
			</JobsWrapper>
		);
	}
}

export default AboutUsJob;
