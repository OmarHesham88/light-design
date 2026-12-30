// The whole shop: to add a product, add a line here and render it in the scene (source/scene.py, POS), packed and open.
export const WA='201034267264'; // WhatsApp number that receives orders
// Listed right to left, as they stand on the rock. L and P: place in the wide and tall pictures: centre x, top, bottom, width (0 to 1).
// in: where the camera looks for the open view, [y, zoom] for wide and tall.
export const PRODUCTS=[
 {id:'herbs',name:'بابونج',line:'كوباية دافية لآخر اليوم.',inside:'زهرة بيضا وقلبها أصفر، زي ما بتشوفها في الأرض.',L:[.914,.545,.82,.11],P:[.81,.495,.625,.17],in:[[.7,2.1],[.575,2.3]]},
 {id:'seed',name:'حبة البركة',line:'على الفطير والجبنة، أو مع معلقة عسل.',inside:'حبة سودة صغيرة، وريحتها تسبقها.',L:[.77,.53,.79,.105],P:[.62,.485,.605,.16],in:[[.69,2.1],[.57,2.3]]},
 {id:'honey',name:'عسل نحل',line:'على العيش، في الشاي، أو معلقة كده لوحدها.',inside:'تقيل، وبينزل على مهله.',L:[.577,.47,.735,.15],P:[.405,.5,.62,.23],in:[[.5,1.6],[.49,1.8]]},
 {id:'oil',name:'زيت زيتون',line:'دهبي وتقيل، ونقطة منه تغيّر الطبق.',inside:'خيط دهبي بينزل على الطبق.',L:[.362,.405,.812,.11],P:[.185,.46,.665,.17],in:[[.56,1.7],[.53,1.8]]},
 {id:'soap',name:'صابون بلدي',line:'قطعتين فوق بعض، ملفوفين بحزام ورق.',inside:'الاسم بارز على القطعة نفسها.',L:[.156,.785,.915,.14],P:[.435,.615,.7,.27],in:[[.82,2.1],[.65,2.1]]}
];
// Ready sets: what goes in, and the picture.
export const SETS=[
 {name:'فطار الجمعة',line:'زيت زيتون وعسل، والعيش السخن عليك.',ids:['oil','honey'],img:'duo1',add:'ضيف الاتنين'},
 {name:'البيت كله',line:'الخمسة مع بعض. تنفع هدية كمان.',ids:['herbs','seed','honey','oil','soap'],img:'all',add:'ضيف الخمسة'},
 {name:'آخر اليوم',line:'كوباية بابونج، ومعاها معلقة عسل.',ids:['herbs','honey'],img:'duo2',add:'ضيف الاتنين'}
];
