import { APPBOY_PERMISSION_PRIMER_KEY } from 'Constants/constants';

const appboy = {};

const flattenObject = ob => {
	const toReturn = {};
	if (!ob) return toReturn;
	Object.keys(ob).forEach(key1 => {
		if (typeof ob[key1] === 'object') {
			const flatObject = flattenObject(ob[key1]);
			Object.keys(flatObject).forEach(key2 => {
				toReturn[`${key1}.${key2}`] = flatObject[key2];
			});
		} else {
			toReturn[key1] = ob[key1];
		}
	});
	return toReturn;
};

class Appboy {
	static openSession() {
		if (document.readyState !== 'complete') {
			setTimeout(() => Appboy.openSession(), 10000);
			return;
		}
		appboy.openSession();
	}

	static isPushSupported() {
		return appboy.isPushSupported();
	}

	static isPushBlocked() {
		return appboy.isPushBlocked();
	}

	static isPushGranted() {
		return appboy.isPushGranted();
	}

	static registerPushNotification(successCallback, failureCallback) {
		appboy.registerAppboyPushMessages(successCallback, failureCallback);
	}

	static logEvent(eventName, eventProperties) {
		if (document.readyState !== 'complete') {
			setTimeout(
				() => Appboy.logEvent(eventName, eventProperties),
				10000,
			);
			return;
		}
		appboy.logCustomEvent(eventName, flattenObject(eventProperties));
	}

	static logPurchase(
		productId,
		price,
		currencyCode,
		quantity = 1,
		purchaseProperties = {},
	) {
		if (document.readyState !== 'complete') {
			setTimeout(
				() =>
					Appboy.logPurchase(
						productId,
						price,
						currencyCode,
						quantity,
						purchaseProperties,
					),
				10000,
			);
			return;
		}
		appboy.logPurchase(
			productId,
			price,
			currencyCode,
			quantity,
			flattenObject(purchaseProperties),
		);
	}

	static identifyUser(userId) {
		if (document.readyState !== 'complete') {
			setTimeout(() => Appboy.identifyUser(userId), 10000);
			return;
		}
		appboy.changeUser(userId);
	}

	static setCustomAttributes(attributes) {
		Object.keys(attributes).forEach(key => {
			appboy.getUser().setCustomUserAttribute(key, attributes[key]);
		});
	}

	static configurePushNotificationPermissionPrimer(appboyModule) {
		appboyModule.subscribeToNewInAppMessages(inAppMessages => {
			const message = inAppMessages[0];
			let shouldDisplayMessage = true;
			if (message && message.extras) {
				// Read the key/value pair for msg-id
				const msgId = message.extras['msg-id'];

				// If this is our push primer message
				if (msgId === APPBOY_PERMISSION_PRIMER_KEY) {
					// We don't want to display the soft push prompt to users on browsers that don't support push, or if the user
					// has already granted/blocked permission
					if (
						!appboy.isPushSupported() ||
						appboy.isPushPermissionGranted() ||
						appboy.isPushBlocked()
					) {
						shouldDisplayMessage = false;
					}
				}
			}
			if (shouldDisplayMessage) {
				appboy.display.showInAppMessage(message);
			}
			// Remove this message from the array of IAMs and return whatever's left
			return inAppMessages.slice(1);
		});
	}
}

export default Appboy;
