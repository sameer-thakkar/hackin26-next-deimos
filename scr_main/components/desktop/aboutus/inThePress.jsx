import React from 'react';
import { Link } from 'react-router';

const InThePress = () => (
	<div className='press-wrapper'>
		<h3 className='press-title'>In the Press</h3>
		<div className='press-list-wrapper'>
			<ul className='press-list'>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						to='http://techcrunch.com/2015/04/24/headout-raises-1-8-million-for-its-travel-app-that-puts-a-concierge-in-your-pocket/'
						title='Headout Raises $1.8 Million For Its Travel App That Puts A Concierge In Your Pocket'
					>
						<img
							src='https://cdn-imgix.headout.com/assets/images/icons/press/tech-crunch-full-logo-355x51.png'
							alt='Tech Crunch'
						/>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						to='http://articles.economictimes.indiatimes.com/2015-04-23/news/61457684_1_nexus-venture-partners-neeraj-arora-kunal-bahl'
						title='US-based Headout raises $1.8 mn from Version One Ventures, 500 startups and Nexus Venture Partners'
					>
						<img
							src='https://cdn-imgix.headout.com/assets/images/icons/press/economic-times-logo.png'
							alt='The Economic Times'
						/>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						to='http://yourstory.com/2015/04/headout-raises-usd-1-8-million/'
						title='Headout raises $1.8 million seed round from Version One Ventures, 500 Startups, NVP and others'
					>
						<img
							src='https://cdn-imgix.headout.com/assets/images/icons/press/your-story-logo.png'
							alt='Your Story'
						/>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						to='https://www.techinasia.com/headout-raises-1-8m/'
						title='With Indian co-founders and investors, US-based booking site Headout just raised $1.8M'
					>
						<img
							src='https://cdn-imgix.headout.com/assets/images/icons/press/techinasia-logo.png'
							alt='Tech in Asia'
						/>
					</Link>
				</li>
				<li className='press'>
					<Link
						className='press-link'
						target='_blank'
						rel='noopener noreferrer'
						to='http://www.nextbigwhat.com/headout-raises-1-8-million-in-seed-funding-for-expansion-297/'
						title='Headout Raises $1.8 Million In Seed Funding For Expansion'
					>
						<img
							src='https://cdn-imgix.headout.com/assets/images/icons/press/next-big-what-logo.png'
							alt='Next Big What'
						/>
					</Link>
				</li>
			</ul>
		</div>
	</div>
);

export default InThePress;
