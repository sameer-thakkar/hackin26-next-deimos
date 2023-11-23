import React from 'react';
import styled from 'styled-components';

import { IMembershipDetails, MembershipStageProgressBar } from '@headout/aqua';

import { useMembershipProfileViewed } from 'Hooks/useMembershipProfileViewed';

import colors from 'Static/typography/colors';

import Accordion from './accordion';
import Conditional from './conditional';

const HeadingContainer = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-top: 1.6rem;

	.account-item {
		padding: 0.6em 0;
		cursor: pointer;
		display: flex;
		align-items: center;
		text-decoration: none;

		color: ${colors.CHARCOAL};
		text-align: left;

		span {
			font-size: 1.4rem;
		}

		&:hover {
			.label {
				color: ${colors.PURPS};
			}
		}
	}

	.red-dot {
		background-color: ${colors.WARNING_RED};
		height: 0.6rem;
		width: 0.6rem;
		border-radius: 50%;
		margin-left: 0.8rem;
	}
`;

const MembershipStatusBarWrapper = styled.div`
	margin-bottom: 2rem;
`;

interface IMembershipLoginItemHeading {
	membershipDetails: IMembershipDetails;
}

const MembershipLoginItemHeading: React.FC<
	IMembershipLoginItemHeading
> = props => {
	const { membershipDetails } = props;
	const { isProfileViewed, handleProfileViewed } =
		useMembershipProfileViewed();

	return (
		<Accordion
			header={
				<HeadingContainer>
					<span className='account-item'>Headout PRO</span>
					<Conditional if={!isProfileViewed}>
						<span className='red-dot' />
					</Conditional>
				</HeadingContainer>
			}
			clickableRegion='header'
			shouldStopEventPropogation
			clickEvent={handleProfileViewed}
			addHeaderPadding={false}
			isHeadoutMembership={true}
		>
			<MembershipStatusBarWrapper>
				<MembershipStageProgressBar
					membershipStage={membershipDetails!.stage}
					membershipBenefits={membershipDetails!.benefits}
					onExperienceNameClick={null}
				/>
			</MembershipStatusBarWrapper>
		</Accordion>
	);
};

export { MembershipLoginItemHeading };
