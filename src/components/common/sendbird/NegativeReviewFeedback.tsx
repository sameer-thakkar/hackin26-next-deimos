import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackTravelAssistantReviewSubmitted } from '@headout/aqua';

import { sendFluffyReviewData } from 'Utils/sendbirdUtils';
import { getSendbirdUserContextSlice } from 'Utils/stateUtils';

import { ISendbirdUser } from 'Reducers/sendbird';

import { strings } from 'Constants/strings';

import { SadReview } from './assets/svgs/SadReview';
import { AnimatedInputField } from './AnimatedInputField';
import { SBNegativeReviewFeedbackContainer } from './styles';

let timeoutId: NodeJS.Timeout;

interface INegativeReviewFeedback {
	onSuccessfulSubmission?: () => void;
}

const delay = (ms: number): Promise<void> =>
	new Promise<void>(resolve => {
		clearTimeout(timeoutId);
		timeoutId = setTimeout(resolve, ms);
	});

export const NegativeReviewFeedback: React.FC<
	INegativeReviewFeedback
> = props => {
	const { onSuccessfulSubmission } = props;
	const [loading, setLoading] = useState<boolean>(false);
	const [enableExitAnimation, shouldEnableExitAnimation] =
		useState<boolean>(false);
	const isMounted = useRef<boolean>(true);
	const { sendbirdUser }: { sendbirdUser: ISendbirdUser } = useSelector(
		state => {
			return {
				sendbirdUser: getSendbirdUserContextSlice(state),
			};
		},
	);

	useEffect(() => {
		return () => {
			isMounted.current = false;
		};
	}, []);

	const onSubmit = async (data: string) => {
		setLoading(true);
		await sendFluffyReviewData(sendbirdUser?.email, 'bad', data);
		trackTravelAssistantReviewSubmitted(data);

		try {
			await delay(800);
			if (isMounted.current) {
				shouldEnableExitAnimation(true);
				await delay(400);

				if (onSuccessfulSubmission) {
					onSuccessfulSubmission();
				}
			}
		} catch (error) {
			//no-op
		} finally {
			setLoading(false);
		}
	};

	return (
		<SBNegativeReviewFeedbackContainer>
			<div className='icon-container'>
				<p className='text'>
					{enableExitAnimation ? (
						<>{strings.SENDBIRD.REVIEW.THANK_YOU}</>
					) : (
						<>
							{strings.SENDBIRD.REVIEW.SORRY} <br />
							{strings.SENDBIRD.REVIEW.HOW_IMPROVE}
						</>
					)}
				</p>
				<SadReview className='svg' />
			</div>
			<AnimatedInputField
				loading={loading}
				onSubmit={onSubmit}
				enableExitAnimation={enableExitAnimation}
			/>
		</SBNegativeReviewFeedbackContainer>
	);
};
