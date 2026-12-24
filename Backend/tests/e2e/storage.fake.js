const photos = [ "/collection_butterfly-700.webp", "/collection_withlove-700.webp" ];
let count = 0;

export const uploadFile = async () => ({ url: `${photos[ ++count % photos.length ]}?upload=${count}` });
