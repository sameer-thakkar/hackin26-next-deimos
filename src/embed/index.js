/* eslint-disable react/jsx-filename-extension */
import React from 'react';
import ReactDOM from 'react-dom';
import ProductCardGrid from './productCardGrid';

import '../less/embed/main.less';

export const version = process.env.RELEASE_VERSION;

export class Embed {
	config = {
		targetClass: 'headout-embed',
	};

	constructor(config) {
		Object.assign(this.config, config);
	}

	run() {
		const { targetClass } = this.config;
		const embeds = document.getElementsByClassName(targetClass);
		for (let k = 0; k < embeds.length; ++k) {
			const e = embeds[k];
			// const dataType = e.getAttribute('data-type');
			// const layout = e.getAttribute('data-layout');
			const offerId = e.getAttribute('data-oid') || null;
			const affiliateId = e.getAttribute('data-aid') || null;

			if (offerId !== null && affiliateId !== null) {
				const children = e.children;
				const productIdList = [];
				for (let i = 0; i < children.length; ++i) {
					const c = children[i];
					productIdList.push(c.getAttribute('data-pid'));
				}
				ReactDOM.render(
					<ProductCardGrid
						offerId={offerId}
						affiliateId={affiliateId}
						productIdList={productIdList}
					/>,
					e,
				);
			}
		}
	}
}

// auto-run for first load
new Embed().run();
