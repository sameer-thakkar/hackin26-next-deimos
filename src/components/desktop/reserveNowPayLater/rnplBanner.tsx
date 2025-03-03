import { css } from '@headout/pixie/css';

import DangerousHTML from 'Components/common/dangerousHTML';

import { Chevron, Wallet } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

import { strings } from 'Constants/strings';

const layoutStyle = css({
	padding: 'space.16',
	borderRadius: 12,
	display: 'flex',
	gap: 'space.12',
	backgroundColor: 'rgba(214, 248, 255, 0.4)',
});

export const RnplBanner = ({
	openKnowMoreModal,
}: {
	openKnowMoreModal: () => void;
}) => {
	const { getCanellationText } = useRnpl();

	return (
		<>
			<div className={layoutStyle}>
				<div>
					<Wallet />
				</div>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.4',
					})}
				>
					<div
						className={css({
							textStyle: 'Semantics/Heading/Regular',
							color: 'rgba(0, 68, 82, 1)',
						})}
					>
						{strings.RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER}
					</div>
					<DangerousHTML
						className={css({
							textStyle: 'Semantics/Para/Medium',
							color: 'rgba(68, 68, 68, 1)',

							'& strong': {
								textStyle: 'Semantics/UI Label/Medium (Heavy)',
							},
						})}
						html={strings.formatString(
							strings.RESERVE_NOW_PAY_LATER.LAST_DATE,
							getCanellationText(),
						)}
					/>
					<button
						className={css({
							textStyle: 'Semantics/UI Label/Medium (Heavy)',
							color: 'rgba(68, 68, 68, 1)',
							display: 'flex',
							gap: 'space.2',
							alignItems: 'center',

							'& .chevron-container': {
								marginTop: '2px',
							},
						})}
						onClick={() => {
							openKnowMoreModal();
						}}
					>
						<div>{strings.RESERVE_NOW_PAY_LATER.KNOW_MORE}</div>
						<div className='chevron-container'>
							<Chevron />
						</div>
					</button>
				</div>
			</div>
		</>
	);
};
