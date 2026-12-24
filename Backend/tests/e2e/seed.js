import productModel from "../../src/models/product.model.js";
import { hashToken } from "../../src/services/token.service.js";
import userModel from "../../src/models/user.model.js";

const PHOTOS = [ "/collection_butterfly-700.webp", "/collection_withlove-700.webp", "/auth_login.webp", "/auth_register.webp", "/editorial_warm.webp" ];
const COLORS = [ [ "Black", "#1c1c1c" ], [ "Olive", "#5d5b36" ] ];
const CATEGORIES = [ "Jackets & Sweatshirts", "Jeans", "Knitwear", "Oversized T-shirts" ];

const photosOf = (id) => PHOTOS.map(photo => ({ url: `${photo}?p=${id}` }));

export async function seed() {
    const seller = await userModel.create({ email: "seller@e2e.test", contact: "9000000001", password: "password1", fullname: "Rohan Mehta", role: "seller" });
    await userModel.create({ email: "buyer@e2e.test", contact: "9000000002", password: "password1", fullname: "Asha Verma" });
    // Known link for the test: /verify-email# followed by 64 times "a"
    await userModel.create({
        email: "unconfirmed@e2e.test", contact: "9000000003", password: "password1", fullname: "Neel Das", emailVerified: false,
        verification: { tokenHash: hashToken("a".repeat(64)), expiresAt: new Date(Date.now() + 3600000), requestedAt: new Date(Date.now() - 3600000) }
    });

    await productModel.create(Array.from({ length: 48 }, (_, index) => ({
        title: `Test Piece ${index + 1}`,
        description: "A piece that only exists in the tests.",
        seller: seller._id,
        gender: index % 2 ? "Women" : "Men",
        category: CATEGORIES[ Math.floor(index / 2) % 4 ],
        price: { amount: 1000 + index, currency: "INR" },
        mrp: 2000,
        images: photosOf(`${index}-0`),
        variants: COLORS.flatMap(([ Color, colorHex ], color) => [ "S", "M", "L" ].map((Size, size) => ({
            attributes: { Color, Size }, colorHex, sku: `T-${index}-${color}-${size}`,
            stock: Size === "L" ? 0 : Size === "M" ? 3 : 20,
            price: { amount: 1000 + index, currency: "INR" }, images: photosOf(`${index}-${color}`)
        })))
    })));
}
