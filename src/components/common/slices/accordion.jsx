import React, { useEffect } from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import Chevron from '../chevron';

const StyledAccordion = styled.div`
	padding: 2.4em 0;
	margin-right: 2.4em;
	border-bottom: 1px solid ${colors.GREY.E2};
	width: 100%;
	display: grid;
	cursor: pointer;
	grid-row-gap: ${({ isOpen }) => (isOpen ? '8px' : '')};

	&:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}

	&:first-child {
		padding-top: 0;
	}

	@media (max-width: 768px) {
		grid-row-gap: 2em;
		margin-right: 0;
		padding: 1.5em 0;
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
	line-height: 1.5;
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-family: ${fonts.GRAPHIK};
	outline: none;
	color: ${colors.GREY[44]};
	font-size: 1.6em;

	.question-text {
		cursor: pointer;
	}

	.with-amp {
		position: absolute;
		top: 0;
		right: 0;
	}

	@media (max-width: 768px) {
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
		font-size: 1.4em;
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
	isOpenOverride = false,
	clickHandler = null,
	useSchema = false,
	isAmp = false,
	questionIndex,
}) => {
	const [isOpen, setOpen] = React.useState(false || isOpenOverride);
	const chevronContainerClass = classNames({
		'state-icon': true,
		'with-amp': isAmp,
	});
	const accordionContainerClass = classNames({
		'accordion-container': isAmp,
	});
	useEffect(() => {
		setOpen(isOpenOverride);
	}, [isOpenOverride]);

	return (
		<StyledAccordion
			as={isAmp ? 'section' : 'div'}
			isAmp={isAmp}
			isOpen={isOpen}
			onClick={() => {
				clickHandler ? clickHandler() : setOpen(!isOpen);
			}}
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
				className='question'
				as={isAmp ? 'header' : 'div'}
				isAmp={isAmp}
			>
				<div
					className='question-text'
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
				className={'answer'}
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
};

Accordion.propsTypes = {
	clickHandler: PropTypes.function,
	isOpenOverride: PropTypes.Boolean,
	heading: PropTypes.string,
	content: PropTypes.any,
	isAmp: PropTypes.bool,
	questionIndex: PropTypes.string,
};

export default Accordion;
