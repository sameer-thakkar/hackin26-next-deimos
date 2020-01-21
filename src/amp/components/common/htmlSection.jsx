import React from 'react';
import PropTypes from 'prop-types';
import DangerousHTML from './dangerousHTML';

class HtmlSection extends React.Component {
	static propTypes = {
		heading: PropTypes.string,
		htmlContent: PropTypes.string.isRequired,
		disableTranslate: PropTypes.bool,
	};

	shouldComponentUpdate(nextProps) {
		return (
			nextProps.heading !== this.props.heading ||
			nextProps.htmlContent !== this.props.htmlContent
		);
	}

	render() {
		const className = this.props.disableTranslate ? 'notranslate' : '';
		const whiteSpaceStrippedContent = this.props.htmlContent
			.replace(/[\s]+/g, ' ')
			.replace(
				/<(\/)?img([^>]*)>/g,
				'<$1amp-img width="200" height="200" layout="responsive"$2>',
			);
		return (
			<div className='html-section'>
				{this.props.heading ? (
					<div className='sub-header'>
						<span>{this.props.heading}</span>
					</div>
				) : null}
				<DangerousHTML
					className={`html-content ${className}`}
					html={whiteSpaceStrippedContent}
				/>
			</div>
		);
	}
}

export default HtmlSection;
