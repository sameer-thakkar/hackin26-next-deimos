import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

const PressWrapper = styled.div`
	.press-title {
		margin: 70px 0 30px;
		font-weight: 600;
		font-size: 3.6em !important;
	}

	.press-list-wrapper {
		background: rgb(250, 250, 250);

		.press-list {
			list-style: none;
			max-width: 1200px;
			display: inline-block;
			width: 100%;
			position: relative;
			margin: 75px 0;
			padding: 0;
			height: 30px;
			overflow: hidden;

			.press {
				display: inline-block;
				margin: 0 20px;

				.press-link {
					display: block;
					line-height: 0;

					img {
						height: 30px;
						-webkit-filter: grayscale(1);
						-moz-filter: grayscale(1);
						-o-filter: grayscale(1);
						-ms-filter: grayscale(1);
						filter: grayscale(1);
						opacity: 0.8;
					}

					&:hover img {
						-webkit-filter: none;
						-moz-filter: none;
						-o-filter: none;
						-ms-filter: none;
						filter: none;
						opacity: 1;
					}
				}
			}
		}
	}
`;

const InThePress = () => (
	<PressWrapper className='press-wrapper'>
		<h3 className='press-title'>In the Press</h3>
		<div className='press-list-wrapper'>
			<ul className='press-list'>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						href='http://techcrunch.com/2015/04/24/headout-raises-1-8-million-for-its-travel-app-that-puts-a-concierge-in-your-pocket/'
						title='Headout Raises $1.8 Million For Its Travel App That Puts A Concierge In Your Pocket'
					>
						<a className='press-link'>
							<img
								src='https://cdn-imgix.headout.com/assets/images/icons/press/tech-crunch-full-logo-355x51.png'
								alt='Tech Crunch'
							/>
						</a>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						href='http://articles.economictimes.indiatimes.com/2015-04-23/news/61457684_1_nexus-venture-partners-neeraj-arora-kunal-bahl'
						title='US-based Headout raises $1.8 mn from Version One Ventures, 500 startups and Nexus Venture Partners'
					>
						<a className='press-link'>
							<img
								src='https://cdn-imgix.headout.com/assets/images/icons/press/economic-times-logo.png'
								alt='The Economic Times'
							/>
						</a>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						href='http://yourstory.com/2015/04/headout-raises-usd-1-8-million/'
						title='Headout raises $1.8 million seed round from Version One Ventures, 500 Startups, NVP and others'
					>
						<a className='press-link'>
							<img
								src='https://cdn-imgix.headout.com/assets/images/icons/press/your-story-logo.png'
								alt='Your Story'
							/>
						</a>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						href='https://www.techinasia.com/headout-raises-1-8m/'
						title='With Indian co-founders and investors, US-based booking site Headout just raised $1.8M'
					>
						<a className='press-link'>
							<img
								src='https://cdn-imgix.headout.com/assets/images/icons/press/techinasia-logo.png'
								alt='Tech in Asia'
							/>
						</a>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						href='http://www.nextbigwhat.com/headout-raises-1-8-million-in-seed-funding-for-expansion-297/'
						title='Headout Raises $1.8 Million In Seed Funding For Expansion'
					>
						<a className='press-link'>
							<img
								src='https://cdn-imgix.headout.com/assets/images/icons/press/next-big-what-logo.png'
								alt='Next Big What'
							/>
						</a>
					</Link>
				</li>
			</ul>
		</div>
	</PressWrapper>
);

export default InThePress;
