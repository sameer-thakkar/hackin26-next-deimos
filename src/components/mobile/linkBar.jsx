import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import DangerousHTML from 'Components/core/common/dangerousHTML';

/**
 * This is the category card which will be used through out the app
 *
 */

class LinkBar extends React.Component {
	static propTypes = {
		title: PropTypes.string.isRequired,
		clickUrl: PropTypes.string.isRequired,
		className: PropTypes.string,
		imageSvg: PropTypes.string,
		clickUrlHref: PropTypes.string,
	};

	componentName = 'category-card';

	render() {
		const {
			className,
			clickUrl,
			imageSvg,
			title,
			clickUrlHref,
		} = this.props;
		return (
			<Link prefetch={false} href={clickUrlHref} as={clickUrl}>
				<a className={`external-link-wrapper block ${className}`}>
					<div className='external-link'>
						<DangerousHTML
							className='external-link-svg'
							html={imageSvg}
						/>
						<span className='external-link-title'>{title}</span>
						<svg
							className='external-link-arrow'
							viewBox='0 0 64 64'
						>
							<g>
								<path
									d='m60.533,15.733l-28.56, 28.328-28.579-28.348c-0.397-0.394-0.917-0.59-1.437-0.59s-1.039, 0.196-1.436,0.59c-0.793,0.787-0.793,
									2.062 0,2.849l29.98,29.735c0.2,0.2 0.494, 0.375 0.757,0.476 0.75,0.282 1.597,0.107 2.166-0.456l29.981-29.735c0.793-0.787
									0.793-2.062 0-2.849-0.794-0.786-2.078-0.786-2.872, 7.10543e-15z'
								/>
							</g>
						</svg>
					</div>
				</a>
			</Link>
		);
	}
}

export default LinkBar;
