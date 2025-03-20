import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import DangerousHTML from 'Components/common/dangerousHTML';
import { Details } from 'Components/desktop/reserveNowPayLater/knowMoreModal';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { WalletModalMedium } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

import { strings } from 'Constants/strings';

const swipesheetLayout = css({
	//Overrides the zIndex set by bottomBar
	zIndex: 1001,

	'& .overflow-container': {
		position: 'relative',
		maxHeight: '29.375rem',
		overflowY: 'auto',
	},
});

const layout = css({
	marginLeft: 'space.24',
	marginRight: 'space.24',
	marginTop: 28,
	marginBottom: 'space.32',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.16',
});

const buttonLayout = css({
	paddingLeft: 'space.24',
	paddingRight: 'space.24',
	paddingTop: 'space.16',
	paddingBottom: 'space.16',
	boxShadow: '0px -1px 8px 0px rgba(17, 17, 17, 0.08)',
});

const headingLayout = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
});

const noteLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.2',
	padding: 'space.12',
	backgroundColor: 'rgba(255, 248, 229, 1)',
	borderRadius: '8px',
});

export const KnowMoreSwipeSheet = ({
	isOpen,
	onClose,
}: {
	isOpen: boolean;
	onClose: () => void;
}) => {
	const {
		isReserveNowPayLaterFlowEnabled,
		getCanellationText,
		cancellableUpto,
	} = useRnpl();

	if (!isReserveNowPayLaterFlowEnabled) {
		return null;
	}

	return (
		<div className={swipesheetLayout}>
			<PopUpSlide
				visible={isOpen}
				onClose={onClose}
				isSelectorModal
				fullHeight={false}
				allowTouchEvents
			>
				<>
					<div className={layout}>
						<div className={headingLayout}>
							<div
								className={css({
									textStyle: 'Semantics/Heading/Regular',
									color: 'rgba(0, 68, 82, 1)',
								})}
							>
								{
									strings.RESERVE_NOW_PAY_LATER
										.BOOK_NOW_PAY_LATER
								}
							</div>
							<div>
								<WalletModalMedium />
							</div>
						</div>
						<div
							className={css({
								borderBottom:
									'1px solid rgba(240, 240, 240, 1)',
							})}
						/>
						<Details
							cancellationText={getCanellationText()}
							cancellableUpto={cancellableUpto}
						/>
						<div className={noteLayout}>
							<div
								className={css({
									textStyle:
										'Semantics/UI Label/Regular (Heavy)',
									color: 'rgba(0, 0, 0, 1)',
								})}
							>{`${strings.RESERVE_NOW_PAY_LATER.NOTE}:`}</div>
							<div
								className={css({
									textStyle: 'Semantics/UI Label/Small',
									color: 'rgba(68, 68, 68, 1)',

									'& strong': {
										textStyle:
											'Semantics/UI Label/Small (Heavy)',
									},
								})}
							>
								<DangerousHTML
									html={
										strings.RESERVE_NOW_PAY_LATER
											.NOTE_DETAIL
									}
								/>
							</div>
						</div>
					</div>
					<div className={buttonLayout}>
						<Button
							as='button'
							size='medium'
							primaryText={strings.RESERVE_NOW_PAY_LATER.GOT_IT}
							variant='primary'
							state='default'
							btnType='black'
							onClick={onClose}
						/>
					</div>
				</>
			</PopUpSlide>
		</div>
	);
};
