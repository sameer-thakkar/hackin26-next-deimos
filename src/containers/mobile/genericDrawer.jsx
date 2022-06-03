import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';
import React from 'react';
import styled from 'styled-components';
import { trackMwebDrawer } from 'Utils/analytics';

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
	display: ${({ visible }) => (visible ? `block` : `none`)};
`;
const GenericDrawerContainer = styled.div`
	position: absolute;
	height: 100%;
	width: 100%;
	top: 100%;
	left: 0;
	transition: top 0.4s;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	background-color: rtansparent;
	&.active {
		top: 0%;
	}
`;
const ContentWrapper = styled.div`
	background-color: #ffffff;
	border-radius: 20px 20px 0px 0px;
`;
const CTAWrapper = styled.div`
	background-color: #ffffff;
	padding: 1.6rem 1.6rem;
	box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
`;
const GenericDrawer = ({
	content,
	cta,
	isVisible,
	setIsVisible,
	analytics,
}) => {
	const [visible, setVisible] = React.useState(isVisible ?? true);
	React.useEffect(() => {
		setVisible(isVisible ?? visible);
		trackMwebDrawer({
			isOpen: visible,
			flowType: analytics.flowType,
			tgid: analytics.tgid,
			eventLabel: analytics.eventLabel,
			[ANALYTICS_PROPERTIES.MB_NAME]: analytics.mbName,
		});
	}, [isVisible]);
	return (
		<GenericDrawerWrapper
			visible={visible}
			onClick={() =>
				setIsVisible ? setIsVisible(false) : setVisible(false)
			}
		>
			<GenericDrawerContainer className={visible ? 'active' : ''}>
				<ContentWrapper>{content}</ContentWrapper>
				<CTAWrapper>{cta}</CTAWrapper>
			</GenericDrawerContainer>
		</GenericDrawerWrapper>
	);
};

export default GenericDrawer;
