import React, { useEffect, useRef } from 'react';

import { IMembershipDetails, MembershipStageProgressBar } from '@headout/aqua';

import Conditional from 'Components/common/conditional';

import { useMembershipProfileViewed } from 'Hooks/useMembershipProfileViewed';

interface IMembershipStageProfileStageSection {
	membershipDetails: IMembershipDetails;
}

export const MembershipProfileStageSection: React.FC<
	React.PropsWithChildren<IMembershipStageProfileStageSection>
> = props => {
	const { membershipDetails } = props;
	const { stage: membershipStage, benefits: membershipBenefits } =
		membershipDetails ?? {};
	const membershipProfileSeenRef = useRef<boolean>(false);
	const { handleProfileViewed } = useMembershipProfileViewed();

	useEffect(() => {
		/**
		 * Sets user profile seen to true
		 */
		if (!membershipProfileSeenRef.current) {
			handleProfileViewed();
			membershipProfileSeenRef.current = true;
		}
	}, []);

	return (
		<Conditional
			if={membershipDetails && membershipStage && membershipBenefits}
		>
			<div className='membership-stage-progress-bar'>
				<MembershipStageProgressBar
					membershipStage={membershipStage}
					membershipBenefits={membershipBenefits}
					onExperienceNameClick={null}
				/>
			</div>
		</Conditional>
	);
};
