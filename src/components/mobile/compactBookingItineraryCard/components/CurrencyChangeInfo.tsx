import classNames from 'classnames';

import { Box, Icon, Text } from '@headout/eevee';
import SvgInfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { getBillableCurrencyMessageAndDescription } from 'Components/desktop/bookingItineraryCard/components/billableCurrencyUtil';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

interface ICurrencyChangeInfo {
	id: string;
	containerStyles?: string;
	shouldShowInfoIcon?: boolean;
}

export const CurrencyChangeInfo = ({
	id,
	containerStyles = '',
	shouldShowInfoIcon = true,
}: ICurrencyChangeInfo) => {
	const {
		billableCurrency,
		billablePriceAsString,
		currency,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
	} = useBreakupContext({ id });

	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};

	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

	const { toolTipMessage: billableCurrencyInfo } =
		getBillableCurrencyMessageAndDescription({
			showUserBillableCurrency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString,
		});
	return (
		<Conditional
			if={
				billableCurrencyCode !== currencyCode ||
				showUserBillableCurrency
			}
		>
			<Box
				className={classNames(
					css({
						display: 'flex',
						alignItems: 'center',
						gap: 'space.4',
						justifyContent: 'flex-start',
						marginTop: 'space.2',
					}),
					containerStyles,
				)}
			>
				<Text textStyle='ui.label.small' color='core.grey.700'>
					{billableCurrencyInfo}
				</Text>
				<Conditional if={shouldShowInfoIcon}>
					<Box>
						<Icon
							svg={props => (
								<SvgInfoCircle
									{...props}
									viewBox='0 0 14 14'
									overflow='visible'
								/>
							)}
							width={14}
							height={14}
							className={css({
								alignSelf: 'center',
								color: 'core.grey.700',
							})}
						/>
					</Box>
				</Conditional>
			</Box>
		</Conditional>
	);
};
