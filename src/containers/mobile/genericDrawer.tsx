import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { trackMwebDrawer } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

const GenericDrawerWrapper = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	bottom: 0;
	right: 0;
	width: 100%;
	height: 100%;
	background: rgba(34, 34, 34, 0.4);
	z-index: 102;
	display: ${({
		// @ts-expect-error TS(2339): Property 'visible' does not exist on type 'Pick<De... Remove this comment to see the full error message
		visible,
	}) => (visible ? `block` : `none`)};
`;
const GenericDrawerContainer = styled.div`
	position: fixed;
	height: 100%;
	width: 100%;
	top: 100%;
	left: 0;
	transition: top 0.4s;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	background-color: rtansparent;
	z-index: 103;
	&.active {
		top: 0%;
	}
`;
const ContentWrapper = styled.div`
	background-color: #ffffff;
	border-radius: 20px 20px 0px 0px;
	overflow: hidden;
`;
const CTAWrapper = styled.div`
	background-color: #ffffff;
	padding: 1.2rem 2.4rem 2.4rem 2.4rem;
	box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
`;
const GenericDrawer = ({
	// @ts-expect-error TS(7031): Binding element 'content' implicitly has an 'any' ... Remove this comment to see the full error message
	content,
	// @ts-expect-error TS(7031): Binding element 'cta' implicitly has an 'any' type... Remove this comment to see the full error message
	cta,
	// @ts-expect-error TS(7031): Binding element 'isVisible' implicitly has an 'any... Remove this comment to see the full error message
	isVisible,
	// @ts-expect-error TS(7031): Binding element 'setIsVisible' implicitly has an '... Remove this comment to see the full error message
	setIsVisible,
	// @ts-expect-error TS(7031): Binding element 'analytics' implicitly has an 'any... Remove this comment to see the full error message
	analytics,
	trackEvents = true,
}) => {
	const [visible, setVisible] = React.useState(isVisible ?? true);
	React.useEffect(() => {
		setVisible(isVisible ?? visible);
		if (trackEvents) {
			trackMwebDrawer({
				isOpen: visible,
				flowType: analytics.flowType,
				tgid: analytics.tgid,
				eventLabel: analytics.eventLabel,
				[ANALYTICS_PROPERTIES.MB_NAME]: analytics.mbName,
			});
		}
	}, [isVisible]);
	return (
		<>
			<GenericDrawerWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				visible={visible}
				onClick={() =>
					setIsVisible ? setIsVisible(false) : setVisible(false)
				}
			></GenericDrawerWrapper>
			<GenericDrawerContainer className={visible ? 'active' : ''}>
				<ContentWrapper>{content}</ContentWrapper>

				<Conditional if={cta}>
					<CTAWrapper>{cta}</CTAWrapper>
				</Conditional>
			</GenericDrawerContainer>
		</>
	);
};

export default GenericDrawer;
