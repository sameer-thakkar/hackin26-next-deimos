import React, { useEffect } from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import Chevron from '../chevron';
import { useAmp } from 'next/amp';

const StyledAccordion = styled.div`
	margin-right: 2.4em;
	border-top: 1px solid ${colors.GREY.E2};
	width: 100%;
	display: grid;

	grid-row-gap: ${({ isOpen }) => (isOpen ? '2.4em' : '')};
	.state-icon {
		display: flex;
		margin-top: 0.6rem;
		align-self: start;
	}

	@media (max-width: 768px) {
		margin-right: 0;
		&.accordion-container[expanded] header .chevron-icon {
			&::before {
				-webkit-transform: rotate(-45deg);
				transform: rotate(-45deg);
			}
			&::after {
				-webkit-transform: rotate(45deg);
				transform: rotate(45deg);
			}
		}
	}
`;

const Title = styled.div`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 1.5em;
	align-items: center;
	outline: none;
	color: ${colors.GREY[44]};
	padding: 3.2rem 0 0 0;
	position: relative;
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

	.with-amp {
		position: absolute;
		top: 0;
		right: 0;
	}

	@media (max-width: 768px) {
		.heading-text:after {
			display: none;
		}
		${({ isAmp }) => {
			return isAmp
				? `
			background-color: transparent;
			outline: none;
			border: none;
			margin: 0;
		`
				: '';
		}}
	}
`;

const ContentBlock = styled.div`
	display: ${({ isOpen }) => (isOpen ? 'grid' : 'none')};
	grid-row-gap: 1em;
	font-family: ${fonts.AVENIR};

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
}) => {
	const isAmp = useAmp();
	const [isOpen, setOpen] = React.useState(false || isAccordionPanelOpen);
	const chevronContainerClass = classNames({
		'state-icon': true,
		'with-amp': isAmp,
	});
	const accordionContainerClass = classNames({
		'accordion-container': isAmp,
	});
	useEffect(() => {
		setOpen(isAccordionPanelOpen);
	}, [isAccordionPanelOpen]);

	const accordionComponent = (
		<StyledAccordion
			as={isAmp ? 'section' : 'div'}
			isAmp={isAmp}
			isOpen={isOpen}
			className={accordionContainerClass}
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
				as={isAmp ? 'header' : 'div'}
				isAmp={isAmp}
				onClick={() => {
					clickHandler ? clickHandler() : setOpen(!isOpen);
				}}
			>
				<div
					className='heading-text'
					{...(useSchema && {
						itemProp: 'name',
					})}
				>
					{heading}
				</div>
				<div className={chevronContainerClass}>
					<Chevron
						isActive={isOpen}
						activeCursor={false}
						className={'chevron-icon'}
					/>
				</div>
			</Title>
			<ContentBlock
				className={'content-body'}
				{...(useSchema && {
					itemProp: 'acceptedAnswer',
					itemType: 'https://schema.org/Answer',
					itemScope: true,
				})}
				isOpen={isOpen}
			>
				<span
					{...(useSchema && {
						itemProp: 'text',
					})}
				>
					{content}
				</span>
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
	questionIndex: PropTypes.string,
};

export default Accordion;
