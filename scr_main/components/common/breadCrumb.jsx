import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Gen from 'Utils/gen';

class BreadCrumb extends React.PureComponent {
	static propTypes = {
		linkTexts: PropTypes.array.isRequired,
		linkUrls: PropTypes.array.isRequired,
	};

	/* eslint-disable max-len */
	getRightArrowSvg = () => (
		<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 451.8 451.8'>
			<path
				d='M345.4 248.3L151.2 442.6c-12.4 12.4-32.4 12.4-44.7 0 -12.4-12.4-12.4-32.4 0-44.7L278.3 225.9 106.4 54c-12.4-12.4-12.4-32.4 0-44.7 12.4-12.4 32.4-12.4 44.8 0l194.3 194.3c6.2 6.2 9.3 14.3 9.3 22.4C354.7 234 351.6 242.1 345.4 248.3z'
				fill='#b5b5b5'
			/>
		</svg>
	);
	/* eslint-enable max-len */

	componentName = 'bread-crumb';

	render() {
		const { linkTexts, linkUrls } = this.props;
		const size = Math.min(linkTexts.length, linkUrls.length);
		const linkTextsCopy = Gen.clone(linkTexts);
		const links = linkTextsCopy.splice(0, size).map((text, index) => {
			const link = linkUrls[index];
			return (
				<span
					itemProp='itemListElement'
					itemScope
					itemType='https://schema.org/ListItem'
					className='link-wrapper'
					key={index}
				>
					<Link
						className='block'
						itemScope
						itemType='https://schema.org/Thing'
						itemProp='item'
						href={link}
					>
						{/*<meta itemProp='name' content={text} />*/}
						{/*<meta itemProp='url' content={link} />*/}
						{text}
					</Link>
					<meta itemProp='position' content={index + 1} />
					{index < size - 1 ? this.getRightArrowSvg() : null}
				</span>
			);
		});

		return (
			<div
				itemScope
				itemType='https://schema.org/BreadcrumbList'
				className='bread-crumb-wrapper notranslate'
			>
				{links}
			</div>
		);
	}
}

export default BreadCrumb;
