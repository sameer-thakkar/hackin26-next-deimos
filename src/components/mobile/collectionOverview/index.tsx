import { Button, Text } from '@headout/eevee';
import { DraggableBottomSheet } from '@headout/espeon/components/common/DraggableBottomSheet';

import AboutPoiSection from 'Containers/common/aboutPoiSection';
import CollectionHighlightSection from 'Containers/common/lfcHighlightsSection';
import PlanYourVisitSection from 'Containers/common/planYourVisitSection';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { getAboutSectionPoiInfo } from 'Utils/collectionsUtils';

import { strings } from 'Constants/strings';

import { overviewRecipe } from './styles';
import type { TCollectionOverview } from './types';

const CollectionOverview = ({
	poiInfo,
	personaAffinityTags = [],
	highlights,
	onClose,
	onCtaClick,
}: TCollectionOverview) => {
	const {
		aboutPoiDescription,
		quickInfo,
		transportationOptions,
		amenities,
		accessibility,
		itemRestrictions,
		clothingRestrictions,
		guestRestrictions,
		entrances,
		timingNotes,
		poiOpSchedules,
		location: poiLocation,
	} = getAboutSectionPoiInfo(poiInfo);

	useBodyScrollLock(true);

	const { name: poiName } = poiInfo ?? {};
	const styles = overviewRecipe();
	const filteredHighlights =
		highlights?.filter(highlight => !!highlight.imageUrl) || [];

	return (
		<div className={styles.root}>
			<DraggableBottomSheet
				sheetHeight='90%'
				isOverHeader
				onCloseCompletion={onClose}
			>
				<div className={styles.header}>
					<Text
						as='h2'
						textStyle='heading.small'
						color='semantic.text.grey.1'
					>
						{poiName}
					</Text>

					<Button
						as='button'
						size='small'
						icon={<CloseIcon />}
						whiteSpace={'nowrap'}
						// @ts-ignore
						btnType='transparent'
						onClick={onClose}
						className={styles.closeButton}
					/>
				</div>

				<div className={styles.content}>
					<div className={styles.primaryContent}>
						<Conditional if={aboutPoiDescription}>
							<AboutPoiSection
								description={aboutPoiDescription || ''}
								quickInfoPoints={quickInfo}
								personaTags={personaAffinityTags}
								isPopupItem={true}
								showHeading={false}
							/>
						</Conditional>

						<Conditional if={filteredHighlights?.length}>
							<div className={styles.highlightsContainer}>
								<Text
									as='h2'
									textStyle='heading.regular'
									className={styles.highlightLabel}
								>
									{strings.HIGHLIGHTS}
								</Text>

								<CollectionHighlightSection
									highlights={filteredHighlights}
									isPopupItem={true}
								/>
							</div>
						</Conditional>
					</div>

					<Conditional if={transportationOptions?.length}>
						<div className={styles.planYourVisitContainer}>
							<Text
								as='h2'
								textStyle='heading.regular'
								className={styles.planYourVisitLabel}
							>
								{strings.PLAN_YOUR_VISIT}
							</Text>

							<PlanYourVisitSection
								poiName={poiName}
								location={poiLocation}
								transportationOptions={transportationOptions}
								amenities={amenities}
								accessibility={accessibility}
								itemRestrictions={itemRestrictions}
								clothingRestrictions={clothingRestrictions}
								guestRestrictions={guestRestrictions}
								entrances={entrances}
								timingNotes={timingNotes}
								poiOpSchedules={poiOpSchedules}
								isPopupItem={true}
							/>
						</div>
					</Conditional>
				</div>

				<div className={styles.footer}>
					<div className={styles.footerBlock}>
						<Button
							as='button'
							size='medium'
							btnType='primary'
							primaryText={strings.CPEX_VIEW_ALL}
							onClick={() => {
								onClose();
								onCtaClick();
							}}
						/>
					</div>
				</div>
			</DraggableBottomSheet>
		</div>
	);
};

export default CollectionOverview;
