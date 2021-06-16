import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import DangerousHTML from '../dangerousHTML';
import Conditional from '../conditional';
import styled from 'styled-components';

const HtmlSectionWrapper = styled.div`
	width: 90%;
	.content-html p {
		font-size: 1.7rem;
		line-height: 1.7em;
	}
	@media (max-width: 768px) {
		width: 100%;
		.content-html p {
			font-size: 1.5rem;
			line-height: 2.4rem;
		}
	}
`;

const HtmlSectionFragment = props => {
	const {
		id,
		disableTranslate,
		heading,
		htmlContent = '',
		isCustomPage,
	} = props;
	const className = disableTranslate ? 'notranslate' : 'translate';
	const whiteSpaceStrippedContent = htmlContent.replace(/[\s]+/g, ' ');
	return (
		<HtmlSectionWrapper id={id}>
			<Conditional if={heading}>
				<div>
					<h2>{heading}</h2>
				</div>
			</Conditional>
			<DangerousHTML
				className={`${isCustomPage ? '' : 'content-html'} ${className}`}
				html={whiteSpaceStrippedContent}
			/>
		</HtmlSectionWrapper>
	);
};

HtmlSectionFragment.propTypes = {
	id: PropTypes.string,
	heading: PropTypes.string,
	htmlContent: PropTypes.string.isRequired,
	disableTranslate: PropTypes.bool,
	isCustomPage: PropTypes.bool,
};

const HtmlSection = withRouter(HtmlSectionFragment);

export default HtmlSection;
