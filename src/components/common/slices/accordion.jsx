import React, { useRef } from 'react';
import { useAmp } from 'next/amp';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { Chevron } from 'Assets/svg/productPage';
import colors from 'Static/typography/colors';

const StyledAccordion = styled.details`
	margin-right: 2.4em;
	border-top: 1px solid ${colors.GREY.E2};
	width: 100%;
	display: grid;

	.chevron-icon {
		transition: transform 0.1s ease;
	}

	&[open] {
		.chevron-icon {
			transform: rotate(180deg);
		}

		.heading {
			margin-bottom: 2.4rem;
		}
	}

	@media (max-width: 768px) {
		margin-right: 0;
	}
`;

const Title = styled.summary`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 1.5em;
	align-items: center;
	outline: none;
	color: ${colors.GREY[44]};
	padding: 3.2rem 0 0 0;
	position: relative;
	margin-bottom: 0;
	transition: margin-bottom 0.1s ease;
	list-style: none;

	&::-webkit-details-marker {
		display: none;
	}

	.heading-text:after {
		height: 2.4rem;
		display: block;
		content: '';
		position: absolute;
		top: 100%;
		width: 100%;
	}

	.heading-text {
		cursor: pointer;
	}

	@media (max-width: 768px) {
		.heading-text:after {
			display: none;
		}

		${({ isAmp }) => {
			return (
				isAmp &&
				`
			background-color: transparent;
			outline: none;
			border: none;
			margin: 0;
		`
			);
		}}
	}
`;

const ContentBlock = styled.div`
	display: grid;
	grid-row-gap: 1em;

	p {
		margin: 0;
	}

	a {
		color: ${colors.PURPLE};
	}

	img {
		width: 100%;
	}
`;

const Accordion = ({
	heading,
	content,
	isAccordionPanelOpen = false,
	clickHandler = null,
	useSchema = false,
	renderAsChildren = false,
	trackClickEvent,
}) => {
	const isAmp = useAmp();
	const accordionRef = useRef(null);

	const handleClick = () => {
		clickHandler?.();

		if (trackClickEvent) {
			const isOpen = accordionRef.current.hasAttribute('open');
			trackClickEvent({ accordionState: isOpen });
		}
	};

	const accordionComponent = (
		<StyledAccordion
			ref={accordionRef}
			open={isAccordionPanelOpen}
			{...(useSchema && {
				itemProp: 'mainEntity',
				itemType: 'https://schema.org/Question',
				itemScope: true,
			})}
		>
			<Title
				role='button'
				tabIndex={0}
				className='heading'
				isAmp={isAmp}
				onClick={handleClick}
			>
				<div
					className='heading-text'
					{...(useSchema && {
						itemProp: 'name',
					})}
				>
					{heading}
				</div>
				<div>
					<Chevron className={'chevron-icon'} />
				</div>
			</Title>
			<ContentBlock
				className={'content-body'}
				{...(useSchema && {
					itemProp: 'acceptedAnswer',
					itemType: 'https://schema.org/Answer',
					itemScope: true,
				})}
			>
				{renderAsChildren ? (
					content
				) : (
					<span
						{...(useSchema && {
							itemProp: 'text',
						})}
					>
						{content}
					</span>
				)}
			</ContentBlock>
		</StyledAccordion>
	);

	return isAmp ? (
		<amp-accordion animate=''>{accordionComponent}</amp-accordion>
	) : (
		accordionComponent
	);
};

Accordion.propsTypes = {
	clickHandler: PropTypes.function,
	isAccordionPanelOpen: PropTypes.Boolean,
	heading: PropTypes.string,
	content: PropTypes.any,
	isAmp: PropTypes.bool,
};

export default Accordion;
