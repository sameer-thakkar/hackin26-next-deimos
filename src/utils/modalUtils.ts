export const showModal = (data: any) => {
	switch (data.type) {
		case 'image': {
			const imageUrl = data.imageUrl;
			const img = document.querySelector('.modal-image img');
			img && img.setAttribute('src', imageUrl);
			break;
		}
		default: {
			break;
		}
	}
	const modal = document.querySelector('.modal-wrapper');
	(modal as any).style.display = 'block';
	setTimeout(() => {
		(modal as any).style.opacity = '1';
	}, 1);
};

export const hideModal = () => {
	const modal = document.querySelector('.modal-wrapper');
	(modal as any).style.opacity = '0';
	setTimeout(() => {
		(modal as any).style.display = 'none';
	}, 300);
};
