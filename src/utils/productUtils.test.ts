import { createIntlAdapter } from 'I18n/createIntlAdapter';
import type { TIntlAdapter } from 'I18n/types';
import type { TIntlMessages } from 'I18n/types';

import enMessages from '../i18n/messages/en.json';

import { initialStateForSelect } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import {
	checkIfMultiVariantComboProduct,
	getAvailableVariants,
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
	hasComboVariants,
} from './productUtils';

describe('test > productUtlils', () => {
	const intl = createIntlAdapter(
		enMessages as unknown as TIntlMessages,
	) as unknown as TIntlAdapter;
	const singleVariantComboProduct =
		comboBookingStore.productStore.byId['18020'];
	const nonComboMultiVariantProduct =
		initialStateForSelect.productStore.byId['9379'];

	it('utility > hasComboVariants', () => {
		expect(hasComboVariants(singleVariantComboProduct)).toEqual(true);
		expect(hasComboVariants(nonComboMultiVariantProduct)).toEqual(false);
	});

	it('utility > checkIfMultiVariantComboProduct', () => {
		const multiVariantComboProduct = {
			...singleVariantComboProduct,
			variants: [
				...singleVariantComboProduct.variants,
				{
					listingPrice: {
						originalPrice: 48.72,
						finalPrice: 43.86,
					},
				},
			],
		};
		expect(
			checkIfMultiVariantComboProduct(multiVariantComboProduct),
		).toEqual(true);
		expect(
			checkIfMultiVariantComboProduct(singleVariantComboProduct),
		).toEqual(false);
		expect(
			checkIfMultiVariantComboProduct(nonComboMultiVariantProduct),
		).toEqual(false);
	});

	it('utility > getAvailableVariants', () => {
		const variants = [
			{ id: '1', listingPrice: { originalPrice: 23 } },
			{ id: '2', listingPrice: null },
			{ id: '3', listingPrice: { originalPrice: 23 } },
			{ id: '4' },
		];
		expect(getAvailableVariants({ variants })).toEqual([
			{ id: '1', listingPrice: { originalPrice: 23 } },
			{ id: '3', listingPrice: { originalPrice: 23 } },
		]);
	});

	it('utility > getURLSlugForEntity', () => {
		const product = initialStateForSelect.productStore.byId['9379'];

		expect(getURLSlugForEntity({ product })).toEqual(
			'https://www.test-headout.com/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/',
		);
		expect(getURLSlugForEntity({ product, paramLang: 'PL' })).toEqual(
			'https://www.test-headout.com/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/',
		);
		expect(getURLSlugForEntity({ product, paramLang: 'fr' })).toEqual(
			'https://www.test-headout.com/fr/billets-vatican/visite-guidee-22-pers-des-musees-du-vatican-et-de-la-chapelle-sixtine-e-9379/',
		);
		expect(
			getURLSlugForEntity({ product, paramLang: 'it', relative: true }),
		).toEqual(
			'/it/musei-vaticani-biglietti/visita-guidata-meno-di-22-ospiti-musei-vaticani-cappella-sistina-e-9379/',
		);
		expect(
			getURLSlugForEntity({ product, paramLang: 'pl', relative: true }),
		).toEqual(
			'/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/',
		);
	});

	it('utility > getProductMetaDescription', () => {
		const product = initialStateForSelect.productStore.byId['9379'];
		expect(getProductMetaDescription(product, intl)).toEqual(
			product.metaDescription,
		);
		product.metaDescription = '';
		expect(getProductMetaDescription(product, intl)).toEqual(
			'Book your Guided Tour of Vatican Museums & Sistine Chapel Rome tickets now! Best prices and deals for Guided Tour of Vatican Museums & Sistine Chapel. Find more information, timings, reviews and photos here.',
		);
	});

	it('utility > getProductPageTitle', () => {
		const product = initialStateForSelect.productStore.byId['9379'];
		expect(getProductPageTitle(product, intl)).toEqual(product.metaTitle);
		product.metaTitle = '';
		expect(getProductPageTitle(product, intl)).toEqual(
			'Guided Tour of Vatican Museums & Sistine Chapel Rome | Headout',
		);
		product.name = 'Small name';
		expect(getProductPageTitle(product, intl)).toEqual(
			'Small name Rome | Tickets, Tours & Deals | Headout',
		);
	});
});
