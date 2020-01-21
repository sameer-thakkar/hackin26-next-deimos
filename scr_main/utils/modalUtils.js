class Modal {
	static showModal(data) {
		switch (data.type) {
			case 'image': {
				const imageUrl = data.imageUrl;
				const img = document.querySelector('.modal-image img');
				img.setAttribute('src', imageUrl);
				break;
			}
			default: {
				break;
			}
		}
		const modal = document.querySelector('.modal-wrapper');
		modal.style.display = 'block';
		setTimeout(() => {
			modal.style.opacity = '1';
		}, 1);
	}

	static hideModal() {
		const modal = document.querySelector('.modal-wrapper');
		modal.style.opacity = '0';
		setTimeout(() => {
			modal.style.display = 'none';
		}, 300);
	}
}

export default Modal;
