import dynamic from 'next/dynamic';

import { Button, Icon, Text } from '@headout/eevee';
import Cross from '@headout/onix/web/ui/cross/Cross';

import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import Modal from 'Components/common/modal';

import { getAboutSectionPoiInfo } from 'Utils/collectionsUtils';

import { strings } from 'Constants/strings';

import { collectionOverviewModalRecipe } from './styles';
import type { TCollectionOverview } from './types';

const AboutPoiSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'AboutPoiSection' */ 'Containers/common/aboutPoiSection'
		),
	{
		ssr: false,
	},
);

const PlanYourVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PlanYourVisitSection' */ 'Containers/common/planYourVisitSection'
		),
	{
		ssr: false,
	},
);

const OverviewHighlights = dynamic(
	() =>
		import(
			/* webpackChunkName: 'OverviewHighlights' */ 'Components/desktop/collectionOverview/components/highlights'
		),
	{
		ssr: false,
	},
);

const CollectionOverview = ({
	poiInfo,
	personaAffinityTags = [],
	highlights,
	showModal,
	handleClose,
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

	const { name: poiName } = poiInfo ?? {};
	const styles = collectionOverviewModalRecipe();
	const filteredHighlights = highlights.filter(
		highlight => !!highlight.imageUrl,
	);

	return (
		<div className={styles.root}>
			<Modal open={showModal} onRequestClose={handleClose}>
				<div
					className={styles.content}
					onClick={e => e.stopPropagation()}
				>
					<div className={styles.header}>
						<Text
							as='h2'
							textStyle='heading.medium'
							color='semantic.text.grey.1'
						>
							{poiName}
						</Text>

						<Button
							as='button'
							size='small'
							icon={<Icon svg={Cross} height={16} width={14} />}
							whiteSpace={'nowrap'}
							// @ts-ignore
							btnType='transparent'
							onClick={handleClose}
							className={styles.closeButton}
						/>
					</div>

					<div className={styles.sections}>
						<Conditional if={aboutPoiDescription}>
							<AboutPoiSection
								description={aboutPoiDescription || ''}
								quickInfoPoints={quickInfo}
								personaTags={personaAffinityTags}
								isPopupItem={true}
								showHeading={false}
							/>
						</Conditional>

						<Conditional if={filteredHighlights.length}>
							<div className={styles.highlights}>
								<OverviewHighlights
									label={strings.HIGHLIGHTS}
									highlights={filteredHighlights}
								/>
							</div>
						</Conditional>

						<Conditional if={transportationOptions?.length}>
							<LazyComponent placeHolderHeight='492px'>
								<Text
									as='h2'
									textStyle={'heading.regular'}
									color='semantic.text.grey.2'
								>
									{strings.PLAN_YOUR_VISIT}
								</Text>

								<PlanYourVisitSection
									poiName={poiName}
									location={poiLocation}
									transportationOptions={
										transportationOptions
									}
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
							</LazyComponent>
						</Conditional>
					</div>
				</div>
			</Modal>
		</div>
	);
};

export default CollectionOverview;
