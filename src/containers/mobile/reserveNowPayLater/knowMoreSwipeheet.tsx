import { Button, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { WalletModalMedium } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

import { strings } from 'Constants/strings';

const swipesheetLayout = css({
	//Overrides the zIndex set by bottomBar
	zIndex: 1000003,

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
	marginBottom: 'space.24',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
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

export const KnowMoreSwipeSheet = ({
	isOpen,
	onClose,
	tourId,
}: {
	isOpen: boolean;
	onClose: () => void;
	tourId?: string | number | undefined;
}) => {
	const {
		isReserveNowPayLaterFlowEnabled,
		getCanellationText,
		pricePayableToday,
	} = useRnpl();

	return (
		<div className={swipesheetLayout}>
			<PopUpSlide
				visible={isOpen && isReserveNowPayLaterFlowEnabled(tourId)}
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
									display: 'flex',
									flexDirection: 'column',
								})}
							>
								<Text
									color='core.oceanblue.900'
									textStyle='heading.regular'
								>
									{
										strings.RESERVE_NOW_PAY_LATER
											.BOOK_NOW_PAY_LATER
									}
								</Text>
								<Text
									textStyle='ui.label.small.heavy'
									color='core.oceanblue.900'
								>
									{
										strings.RESERVE_NOW_PAY_LATER
											.OPTION_AT_CHECKOUT
									}
								</Text>
							</div>
							<div>
								<WalletModalMedium />
							</div>
						</div>
						<div
							className={css({
								borderBottom: '1px solid',
								borderColor: 'core.grey.200',
							})}
						/>
						<Text textStyle='para.regular' color='core.grey.800'>
							{strings.formatString(
								strings.RESERVE_NOW_PAY_LATER.KNOW_MORE_DETAILS,
								pricePayableToday,
								getCanellationText(tourId),
							)}
						</Text>
					</div>
					<div className={buttonLayout}>
						<Button
							as='button'
							size='medium'
							primaryText={
								strings.RESERVE_NOW_PAY_LATER.SOUNDS_GOOD
							}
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
