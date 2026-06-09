import { useEffect } from 'react';
import type { TOnSelectPaymentMethodProps } from 'src/components/common/paymentMethods/multiPaymentMethodSelection';
import { RadioButton } from 'src/components/common/radioButton';
import type { TSavedCard } from 'src/types/pricing';

import Icon from '@headout/aer/src/atoms/Icon';
import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { CvvInputBox } from 'Components/common/paymentMethods/cvvInputBox';
import type { TCvvInputParams } from 'Components/mobile/paymentMethods/multiPaymentMethodSelection';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getBrandIcon } from 'Utils/cardUtils';
import { formatExpiryDate } from 'Utils/dateUtils';
import { getUser } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { PAYMENT_METHOD } from 'Constants/constants';

import { useIsSaveCardEnabled } from '../paymentFields/saveCardCheckbox/hook/useIsSaveCardSupported';

import {
	cardTextStyles,
	radioButtonWrapperStyles,
	savedCardStyles,
} from './savedCardSelectionStyles';

export type TSavedCardSelectionProps = {
	title?: string;
	savedCards: TSavedCard[];
	setCardForPayment: (args: TOnSelectPaymentMethodProps) => void;
	selectedSavedCardId?: string;
	userInputCvv?: string;
	onEnterCvv?: (cvvInput: TCvvInputParams) => void;
	isMobile?: boolean;
	isBnplSavedCard?: boolean;
};

export const SavedCardSelection = ({
	title,
	savedCards,
	setCardForPayment,
	selectedSavedCardId,
	userInputCvv,
	onEnterCvv,
	isMobile = false,
	isBnplSavedCard = false,
}: TSavedCardSelectionProps) => {
	const isSaveCardEnabled = useIsSaveCardEnabled();
	const user = useAppSelector(state => getUser(state));

	if (
		(!savedCards?.length || !isSaveCardEnabled || !user) &&
		!isBnplSavedCard
	)
		return null;

	const onSavedCardSelection = ({
		cardScheme,
		isCvvRequired,
		savedCardId,
		cardBin,
	}: {
		savedCardId: string;
		isCvvRequired: boolean;
		cardScheme: string;
		cardBin?: string;
	}) => {
		setCardForPayment({
			paymentMethod: PAYMENT_METHOD.CARD,
			savedCardId,
			tokenizedCvv: userInputCvv,
			isCvvRequired,
			cardScheme,
			cardBin,
		});
	};

	return (
		<div className={savedCardStyles.container}>
			<Text align='left' css={savedCardStyles.titleText}>
				{title}
			</Text>
			<div className={savedCardStyles.cardContainer}>
				{savedCards.map((card, index) => (
					<SavedCardItem
						key={card.id}
						card={card}
						isSelected={selectedSavedCardId === card.id}
						onSelect={() =>
							onSavedCardSelection({
								cardScheme: card.cardScheme,
								savedCardId: card.id,
								isCvvRequired: card.isCvvRequired,
								cardBin: card.cardBin,
							})
						}
						showDivider={index !== savedCards.length - 1}
						userInputCvv={userInputCvv}
						onEnterCvv={(cvv: string) =>
							onEnterCvv?.({
								isCvvRequired: card.isCvvRequired,
								cvv: cvv,
								cardScheme: card.cardScheme,
								cardBin: card.cardBin,
							})
						}
						isMobile={isMobile}
						isBnplSavedCard={isBnplSavedCard}
					/>
				))}
			</div>
		</div>
	);
};

type SavedCardItemProps = {
	card: TSavedCard;
	isSelected: boolean;
	onSelect: () => void;
	showDivider: boolean;
	userInputCvv?: string;
	onEnterCvv?: (cvv: string) => void;
	isMobile?: boolean;
	isBnplSavedCard?: boolean;
};

const SavedCardItem = ({
	card,
	isSelected,
	onSelect,
	showDivider,
	userInputCvv,
	onEnterCvv,
	isMobile = false,
	isBnplSavedCard = false,
}: SavedCardItemProps) => {
	useEffect(() => {
		if (isBnplSavedCard) onSelect();
	}, []);
	return (
		<>
			<CardContent
				card={card}
				isSelected={isSelected}
				onSelect={onSelect}
				userInputCvv={userInputCvv}
				onEnterCvv={onEnterCvv}
				isMobile={isMobile}
				isBNPLSavedCard={isBnplSavedCard}
			/>
			{showDivider && <HorizontalLine />}
		</>
	);
};

type CardContentProps = {
	card: TSavedCard;
	isSelected: boolean;
	onSelect: () => void;
	userInputCvv?: string;
	onEnterCvv?: (cvv: string) => void;
	isMobile?: boolean;
	isBNPLSavedCard?: boolean;
};

const CardContent = ({
	card,
	isSelected,
	onSelect,
	userInputCvv,
	onEnterCvv,
	isMobile = false,
	isBNPLSavedCard = false,
}: CardContentProps) => {
	const {
		displayName,
		lastFourDigits,
		expiryMonth,
		expiryYear,
		cardScheme,
		isCvvRequired,
	} = card;

	return (
		<div
			className={savedCardStyles.contentWrapper}
			onClick={onSelect}
			onKeyDown={e => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					onSelect();
				}
			}}
			tabIndex={0}
			role='button'
			aria-pressed={isSelected}
		>
			<div className={savedCardStyles.cardDetailsWrapper}>
				{isMobile ? (
					<>
						<div className={savedCardStyles.leftSection}>
							<CardContentInner
								isSelected={isSelected}
								displayName={displayName}
								lastFourDigits={lastFourDigits}
								expiryMonth={expiryMonth}
								expiryYear={expiryYear}
								isMobile={isMobile}
								isBNPLSavedCard={isBNPLSavedCard}
							/>
						</div>
						<div
							className={cx(
								cardTextStyles.iconContainer,
								css({ marginLeft: 'auto' }),
							)}
						>
							<Icon src={getBrandIcon(cardScheme)} />
						</div>
					</>
				) : (
					<CardContentInner
						isSelected={isSelected}
						displayName={displayName}
						lastFourDigits={lastFourDigits}
						expiryMonth={expiryMonth}
						expiryYear={expiryYear}
						cardScheme={cardScheme}
						isMobile={isMobile}
						isBNPLSavedCard={isBNPLSavedCard}
					/>
				)}
			</div>
			<Conditional if={isCvvRequired && isSelected}>
				<CvvInputBox
					onCvvChange={onEnterCvv ?? (() => {})}
					cvvValue={userInputCvv ?? ''}
					showTitle={!isMobile}
					isMobile={isMobile}
					cardScheme={cardScheme}
				/>
			</Conditional>
		</div>
	);
};

const CardContentInner = ({
	isSelected,
	displayName,
	lastFourDigits,
	expiryMonth,
	expiryYear,
	cardScheme,
	isMobile,
	isBNPLSavedCard = false,
}: {
	isSelected: boolean;
	displayName: string;
	lastFourDigits: number;
	expiryMonth: number;
	expiryYear: number;
	cardScheme?: string;
	isMobile: boolean;
	isBNPLSavedCard?: boolean;
}) => (
	<>
		<RadioButtonWrapper isSelected={isSelected} />
		<CardDetails
			displayName={displayName}
			lastFourDigits={lastFourDigits}
			expiryMonth={expiryMonth}
			expiryYear={expiryYear}
			cardScheme={!isMobile ? cardScheme : undefined}
			isMobile={isMobile}
			area='checkout'
			isBNPLSavedCard={isBNPLSavedCard}
		/>
	</>
);

type CardDetailsProps = {
	displayName: string;
	lastFourDigits: number;
	expiryMonth: number;
	expiryYear: number;
	cardScheme?: string;
	isMobile?: boolean;
	area?: 'checkout' | 'profile';
	isBNPLSavedCard?: boolean;
};

export const CardDetails = ({
	displayName,
	lastFourDigits,
	expiryMonth,
	expiryYear,
	cardScheme,
	isMobile = false,
	area = 'checkout',
	isBNPLSavedCard = false,
}: CardDetailsProps) => {
	const intl = useIntlAdapter();
	const title = isBNPLSavedCard
		? `XXXX XXXX XXXX ${lastFourDigits}`
		: displayName;
	const content = isBNPLSavedCard
		? intl.t('PAY_NOW.EXPIRES_ON') +
		  formatExpiryDate(expiryMonth, expiryYear)
		: `XX ${lastFourDigits} • ${formatExpiryDate(expiryMonth, expiryYear)}`;
	return (
		<div
			className={savedCardStyles.cardDetailsContainer}
			data-qa-marker='saved-card-details'
		>
			<div className={savedCardStyles.cardNameContainer}>
				<Text
					className={
						area === 'profile'
							? cardTextStyles.cardNameSmall
							: cardTextStyles.cardNameRegular
					}
					data-qa-marker='saved-card-name'
				>
					{title}
				</Text>
				{!isMobile && cardScheme && (
					<div
						className={cardTextStyles.iconContainer}
						data-qa-marker='saved-card-scheme-icon'
					>
						<Icon height={2} src={getBrandIcon(cardScheme)} />
					</div>
				)}
			</div>
			<Text
				className={cardTextStyles.cardDetails}
				data-qa-marker='saved-card-number-expiry'
			>
				{content}
			</Text>
		</div>
	);
};

const RadioButtonWrapper = ({ isSelected }: { isSelected: boolean }) => (
	<div className={radioButtonWrapperStyles}>
		<RadioButton paymentMethod='Credit Card' isSelected={isSelected} />
	</div>
);

export const HorizontalLine = () => (
	<div
		className={css({
			borderBottomWidth: '1px',
			borderColor: 'semantic.surface.light.grey.3',
		})}
	/>
);
