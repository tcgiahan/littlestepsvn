const lsContact = {shopee:"",facebook:"",email:""};
const lsSampleAges = {5:9,13:6,100:3,101:4,102:6};
const lsSkillByProduct = {
 5:"Khi đặt một vòng lên trụ, bé phải nhìn vị trí lỗ và điều chỉnh cổ tay. Thử vòng lớn và nhỏ cũng cho bé cơ hội nhận ra sự khác nhau về kích thước.",
 6:"Bé xoay từng khối để tìm lỗ có cùng đường viền. Việc thử nhiều hướng giúp bé làm quen với hình dạng và phối hợp tay với mắt.",
 7:"Sờ các bề mặt khác nhau giúp bé phân biệt cảm giác mềm và nhám. Khi ba mẹ gọi tên hình trên trang, bé có thể liên hệ từ nghe được với hình đang nhìn.",
 8:"Khi giả vờ chuẩn bị bữa ăn, bé có thể gọi tên đồ dùng, sắp xếp các bước và chia vai với ba mẹ.",
 9:"Bé thử đặt các con vật theo nhiều thứ tự và quan sát lúc nào chồng đồ chơi đứng vững. Qua đó, bé làm quen với vị trí và thăng bằng.",
 10:"Bé cần nhớ vị trí hình vừa lật và chờ đến lượt để tìm cặp. Bắt đầu với ít cặp giúp bé dễ theo dõi, rồi có thể thêm dần.",
 11:"Bé nhìn trước đường đi và điều chỉnh tay để đưa quân trượt qua các khúc cua. Khi gặp ngõ cụt, bé có thể thử đường khác.",
 12:"Khi cầm dụng cụ và ghép các chi tiết, bé tập điều chỉnh lực tay và hướng đặt. Bé cũng có thể tự nghĩ cách lắp khác nhau.",
 13:"Khi quả bóng lăn, bé có thể dõi mắt theo rồi với tay về phía bóng. Bề mặt vải và các mảng màu tạo thêm cơ hội khám phá bằng mắt và tay.",
 14:"Khi thử lồng các vòng vào trụ, bé điều chỉnh hướng cầm và nhận ra cách các vòng khác kích thước xếp lên nhau.",
 15:"Bé quan sát hình dạng của từng phần để tìm chỗ ghép. Thử cách bố trí khác nhau giúp bé hình dung vị trí và kích thước.",
 100:"Các mảng vải có bề mặt khác nhau cho bé cơ hội khám phá bằng tay khi ba mẹ đưa khăn vào tầm với.",
 101:"Hình vòng giúp bé có chỗ đặt ngón tay để tập nắm và thả. Ba mẹ có thể đưa vòng lần lượt về hai phía để bé thử với tay.",
 102:"Khi ba mẹ lăn bóng chậm, bé có thể dõi mắt theo và thử chạm vào bóng. Họa tiết tương phản tạo điểm để bé quan sát.",
 103:"Bé so sánh kích thước cốc để xem chiếc nào lồng vào chiếc nào, rồi thử đổi thứ tự khi các cốc chưa vừa.",
 104:"Núm cầm tạo điểm để bé tập cầm bằng các ngón tay. Đưa miếng ghép vào đúng ô cho bé cơ hội phối hợp tay và mắt.",
 105:"Ba mẹ có thể cùng bé nhìn và gọi tên màu ở mỗi toa, rồi thử tìm hai toa có cùng màu.",
 106:"Bé so hình dáng từng miếng rau với ô trống và xoay miếng ghép để tìm hướng phù hợp.",
 107:"Bé nhìn một tấm thẻ, kể lại chi tiết vừa thấy rồi nối với tấm kế tiếp để tạo câu chuyện ngắn.",
 108:"Đổi vị trí mắt và miệng giúp bé thử nhiều biểu cảm rồi nghĩ ra tình huống cho từng khuôn mặt.",
 109:"Bé thử thay đổi khoảng cách hai trụ và quan sát mặt cầu đứng vững ở vị trí nào.",
 110:"Các khuôn lá và hoa cho bé thử sắp xếp nhiều bố cục và tự chọn chi tiết cho khu vườn của mình.",
 111:"Bé dùng tay điều khiển quân trượt theo đường cong, điều chỉnh hướng khi đến điểm rẽ."
};
function lsAgeBadge(p){
 const months=p.minMonths??lsSampleAges[p.id];
 return p.age.includes(1)&&Number.isInteger(months)?"Từ "+months+" tháng":p.ageText;
}

const lsProductStories={
 5:"Bộ tháp biến việc xếp vòng thành một trò thử và điều chỉnh. Ba mẹ có thể đưa từng vòng cho bé, đặt hai vòng cạnh nhau rồi gọi tên chiếc lớn và chiếc nhỏ. Khi bé làm quen, để bé tự chọn vòng tiếp theo.",
 6:"Mỗi khối cho bé một câu đố nhỏ: hình này sẽ đi qua ô nào? Ba mẹ có thể bắt đầu với hai khối khác nhau rõ rệt, gọi tên hình và để bé có thời gian thử xoay trước khi làm mẫu.",
 7:"Mỗi trang là một dịp để bé vừa nhìn hình vừa khám phá bề mặt bằng tay. Ba mẹ có thể chọn một trang, chỉ vào hình, nói một từ đơn giản rồi dừng lại để bé phản ứng hoặc chạm lại vào hình đó.",
 8:"Bộ bếp phù hợp với trò đóng vai quán ăn hoặc nấu bữa tối. Ba mẹ có thể gọi món để bé chọn dụng cụ, nói mình đang làm gì rồi mời cả nhà thử món ăn tưởng tượng.",
 9:"Bắt đầu với vài con vật để bé dễ thử nhiều cách xếp. Sau mỗi lượt, cùng bé nhìn xem con nào có mặt đế rộng hơn và dự đoán chuyện gì xảy ra nếu đổi vị trí của hai con.",
 10:"Ba mẹ có thể úp vài cặp thẻ trong một hàng và thay phiên lật hai thẻ. Nếu hai hình khác nhau, cùng gọi tên hình rồi úp lại. Khi bé nhớ vị trí dễ hơn, thêm một cặp để tăng thử thách.",
 11:"Ba mẹ có thể cùng bé chọn một điểm đến trên bảng và dừng ở mỗi khúc rẽ để bé quyết định đi tiếp hướng nào. Nếu bé đi vào ngõ cụt, khuyến khích bé quay về điểm rẽ và thử lại.",
 12:"Bộ xưởng tạo bối cảnh để bé đóng vai thợ sửa đồ. Ba mẹ có thể giao một nhiệm vụ nhỏ, chẳng hạn tìm dụng cụ phù hợp hoặc tháo và lắp lại một chi tiết theo mẫu rồi để bé thử cách riêng.",
 13:"Bóng vải phù hợp cho những lượt chơi ngắn cùng ba mẹ. Thử đặt bóng trong tầm nhìn rồi lăn chậm từ một bên sang bên kia, dừng lại để bé quan sát, quay đầu hoặc đưa tay về phía bóng.",
 14:"Cùng bé lấy các vòng ra, đặt chúng thành hàng và thử lồng lại từng chiếc. Ba mẹ có thể hỏi chiếc nào lớn hơn và để bé kiểm tra bằng cách áp hai vòng cạnh nhau.",
 15:"Ba mẹ có thể bắt đầu bằng một góc nhà nhỏ rồi cùng bé thêm các phần còn lại. Khuyến khích bé quan sát chỗ ghép, nói tên phần đang lắp và kể ai sẽ ở trong căn nhà mình vừa làm.",
 100:"Đặt khăn trên một bề mặt phẳng và để người lớn giữ khăn trong tầm tay bé. Ba mẹ có thể lần lượt đưa các vùng vải trong tầm với để bé chạm và quan sát phản ứng của bé với từng bề mặt.",
 101:"Đưa vòng ngang tầm tay để bé có cơ hội tự nắm. Khi bé đã quen, ba mẹ có thể đổi bên và để bé quyết định có muốn với lấy hay không, giữ mỗi lượt chơi ngắn.",
 102:"Ba mẹ có thể cho bé nhìn bóng lúc đứng yên, rồi lăn nhẹ và dừng lại. Những lượt ngắn giúp bé có thời gian lần theo chuyển động và thử với khi bóng trở về gần mình.",
 103:"Thử đặt hai cốc cạnh nhau để bé nhìn sự khác biệt về kích thước. Sau đó, cho bé tự chọn cốc để lồng vào nhau hoặc xếp thành một chồng nhỏ rồi đổi thứ tự.",
 104:"Dùng một miếng ghép mỗi lượt để bé dễ tìm ô tương ứng. Nếu miếng ghép chưa vào đúng chỗ, ba mẹ có thể chỉ đường viền và để bé thử xoay bằng núm cầm.",
 105:"Cùng bé nối các toa và tạo một câu chuyện như chuyến tàu đi qua vườn. Khi đoàn tàu dừng, thử gọi một màu và mời bé chỉ vào toa có màu đó.",
 106:"Cho bé chọn một miếng rau và tìm chỗ phù hợp trên bảng. Ba mẹ có thể gọi tên rau và cùng bé nhìn đường viền trước khi thử xoay miếng ghép.",
 107:"Rút hai thẻ rồi cùng bé kể một câu nối hai hình. Mỗi lần đổi thứ tự thẻ, hỏi bé câu chuyện sẽ thay đổi ra sao để bé có dịp dùng từ và diễn đạt ý của mình.",
 108:"Cùng bé ghép một khuôn mặt rồi gọi tên cảm xúc mà khuôn mặt gợi ra. Sau đó, chỉ đổi một chi tiết để bé thấy mắt hoặc miệng có thể làm biểu cảm trông khác đi.",
 109:"Bắt đầu bằng hai trụ và một khối bắc ngang. Ba mẹ có thể mời bé dự đoán mặt cầu có giữ được không khi di chuyển trụ, sau đó thử và xem kết quả.",
 110:"Ba mẹ có thể cùng bé chọn vài khuôn rồi tạo từng chiếc lá và bông hoa. Cho bé tự sắp xếp chúng, đặt tên khu vườn và kể vì sao bé chọn vị trí đó.",
 111:"Bé chọn một đường từ điểm bắt đầu đến đích và trượt quân qua các đoạn cong. Ba mẹ có thể để bé thử một đường khác, rồi cùng so sánh đường nào cần đổi hướng nhiều hơn."
};
function lsProductIntro(p){
 return '<p>'+escHtml(lsProductStories[p.id]||"Ba mẹ có thể tự chọn các món phù hợp với độ tuổi và sở thích của bé. Xem phần giới thiệu từng món trong danh mục để chọn một hoạt động mà cả nhà muốn thử cùng nhau.")+'</p>';
}
function lsSkillDetails(p){
 const reason=lsSkillByProduct[p.id];
 const tags=p.tags.length?"<p><b>"+p.tags.map(escHtml).join(" · ")+"</b></p>":"";
 return tags+"<p>"+escHtml(reason||p.desc)+"</p>";
}
function lsPriceMatches(price){
 const range=document.getElementById("lsPrice").value;
 return range==="all"||(range==="low"&&price<150000)||(range==="mid"&&price>=150000&&price<=200000)||(range==="high"&&price>200000);
}
const lsSampleReviews=[
 [10,5,"Minh Anh","Ban đầu mình chỉ bày ba cặp thẻ để bé dễ theo dõi. Sau vài lượt, bé bắt đầu nhớ hình con mèo nằm ở góc nào và còn nhắc mình chờ đến lượt. Khi bé chơi quen, hai mẹ con dùng hình trên thẻ để kể một câu chuyện ngắn."],
 [10,4,"Thảo Vy","Bé thích tự úp thẻ và làm người chia lượt hơn là chơi tìm cặp ngay. Nhà mình gọi tên từng hình trước rồi mới úp xuống, bé tham gia lâu hơn. Khi bày nhiều thẻ cùng lúc thì bé hơi rối, nên mình cất bớt và thêm dần ở buổi sau."],
 [9,5,"Gia Linh","Hai mẹ con thay phiên đặt từng con vật lên chồng. Mỗi lần chồng đổ, mình hỏi bé muốn đổi con nào xuống dưới, và bé thử vài cách trước khi chọn được cách đứng vững. Ngoài xếp tầng, bé còn dùng các con vật để đóng vai đang ở nông trại."],
 [8,4,"Ngọc Mai","Bé thích mở quán ăn và hỏi cả nhà hôm nay muốn dùng món gì. Mình chơi cùng bằng cách gọi tên dụng cụ rồi để bé tự sắp xếp thứ tự nấu. Nhà mình chuẩn bị thêm một rổ nhỏ cạnh bếp để bé dễ cất hết phụ kiện sau khi chơi."],
 [7,5,"Hà My","Khi đọc sách vải, mình thường chỉ một hình và gọi tên thật chậm rồi chờ bé chạm vào. Có hôm bé chỉ muốn lật đi lật lại một trang vì thích bề mặt trên đó. Cách chơi này khá tiện cho những lúc mình muốn ngồi cùng bé vài phút."],
 [6,4,"Yến Nhi","Lúc đầu bé thử đẩy khối vào ô gần nhất nên thường bị kẹt. Mình đưa hai hình có đường viền khác nhau rõ ràng và cho bé thời gian xoay. Sau vài lần, bé tự nhìn vào ô trước khi chọn khối, dù vẫn cần hỗ trợ với các hình gần giống nhau."],
 [14,5,"Phương Anh","Mình cùng bé lấy hết vòng ra rồi đặt cạnh nhau để tìm chiếc lớn nhất. Bé thích thử xếp theo ý mình và tự nhận ra có lúc chiếc vòng bị mắc. Khi bé muốn đổi cách chơi, hai mẹ con dùng các vòng để gọi tên màu."],
 [11,4,"Đức Minh","Bé chọn điểm đến trước rồi mới đưa quân trượt qua từng khúc cua. Có đoạn bé đi vào ngõ cụt, mình hỏi nếu quay lại một bước thì còn đường nào khác. Trò này hợp với những lúc bé muốn ngồi chơi tập trung, còn ngày bé mệt thì nhà mình chỉ thử một đường ngắn."],
 [12,5,"Hoàng Anh","Bé thích đóng vai thợ sửa đồ và mang dụng cụ đến kiểm tra từng món trong góc chơi. Mình giao một nhiệm vụ nhỏ như tìm chi tiết cần ghép rồi để bé tự làm trước. Điều mình thích là cùng một bộ mà mỗi ngày bé có thể nghĩ ra một công việc khác."],
 [15,4,"Thanh Trúc","Nhà mình chia bộ thành từng phần để bé ghép một góc nhỏ trước, sau đó mới mở rộng thành căn nhà. Bé thích nhất là chọn ai sẽ ở trong nhà và kể về từng phòng. Buổi đầu làm cùng ba mẹ dễ bắt nhịp hơn vì bé còn phải làm quen với các kiểu ghép."]
];
function lsSampleReviewSection(id){
 const samples=lsSampleReviews.filter(([productId])=>!id||productId===id);
 if(!samples.length)return "";
 return '<section class="ls-sample-reviews"><h4>Đánh giá minh họa</h4><p>Các nhận xét và tên dưới đây là hư cấu để minh họa cách hiển thị.</p>'+
 samples.map(([productId,stars,name,text])=>'<article class="ls-review"><b>'+escHtml(name)+' · '+stars+'/5 sao</b>'+
  (!id?'<p><a href="#product-'+productId+'">'+escHtml(findProduct(productId).name)+'</a></p>':'')+
  '<p>'+escHtml(text)+'</p><small>Đánh giá minh họa</small></article>').join("")+'</section>';
}
function lsReviewEntries(id){
 return (lsOnline?lsCloud.reviews:lsRead("lsProductReviews",[])).filter(entry=>id==null?Number(entry.productId)!==0:Number(entry.productId)===Number(id));
}
function lsPurchased(user,product){
 if(!user||!product)return false;
 return (lsOnline?lsCloud.orders:lsRead("lsOrders:"+user.phone,[])).some(order=>order.status!=="cancelled"&&order.items.some(item=>
  item.id===product.id||item.giftIds?.includes(product.id)||(item.id==null&&item.name===product.name)
 ));
}
function lsReviews(id){
 const items=lsReviewEntries(id);
 return items.length?items.map(review=>{
  const product=findProduct(review.productId);
  const productLink=!id&&product?'<a href="#product-'+product.id+'">'+escHtml(product.name)+'</a> ':"";
  const name=review.name||"Phụ huynh Little Steps";
  const date=review.updated||review.date;
  const time=date&&Number.isFinite(Date.parse(date))?'<time datetime="'+escHtml(new Date(date).toISOString())+'">'+new Date(date).toLocaleDateString("vi-VN")+'</time>':"";
  return '<article class="ls-review ls-customer-review"><div class="review-person"><span class="review-avatar" aria-hidden="true">'+escHtml(name.trim().charAt(0).toUpperCase())+'</span><div><b>'+escHtml(name)+'</b>'+productLink+'</div></div><div class="review-meta">'+starsHtml(Number(review.stars))+time+'</div><p class="ls-review-text">'+escHtml(review.text)+'</p></article>';
 }).join(""):'<p>Chưa có nhận xét.</p>';
}
function lsProductGallery(p){
 const alternates={
  9:["images/khac-ten-nong-trai.png","Nông trại xếp tầng có khắc tên - ảnh minh họa"],
  10:["images/khac-ten-the.png","Thẻ lật tìm bạn có khắc tên - ảnh minh họa"],
  5:["images/khac-ten-thap.png","Tháp gỗ có khắc tên - ảnh minh họa"]
 };
 if(!p.img||!alternates[p.id])return "";
 return '<div class="pd-gallery" role="group" aria-label="Ảnh sản phẩm">'+[[p.img,p.name],alternates[p.id]].map(([image,label],i)=>
  '<button type="button" data-gallery-photo="'+image+'" data-gallery-label="'+escHtml(label)+'" aria-pressed="'+!i+'" aria-label="'+escHtml(label)+'"><img src="'+image+'" alt="" width="66" height="56"></button>'
 ).join("")+'</div>';
}
function lsReviewComposer(selectedId){
 const user=currentUser();
 if(!user)return '<p><a class="btn-solid" href="#login" data-review-login>Đăng nhập để viết đánh giá</a></p>';
 const purchased=products.filter(product=>lsPurchased(user,product));
 if(!purchased.length)return '<p>Bạn có thể viết đánh giá sau khi đặt mua sản phẩm.</p><a href="#explore">Khám phá đồ chơi →</a>';
 const selected=purchased.find(product=>product.id===selectedId);
 return '<label class="ls-review-pick">Sản phẩm đã mua <select id="lsReviewProduct"><option value="">Chọn sản phẩm</option>'+
 purchased.map(product=>'<option value="'+product.id+'" '+(selected===product?'selected':'')+'>'+escHtml(product.name)+'</option>').join("")+
 '</select></label><div id="lsReviewFields">'+(selected?lsReviewForm(selected):'<p>Chọn món bạn muốn đánh giá.</p>')+'</div>';
}
document.addEventListener("change",event=>{
 if(event.target.id!=="lsReviewProduct")return;
 const product=findProduct(event.target.value);
 document.getElementById("lsReviewFields").innerHTML=product?lsReviewForm(product):'<p>Chọn món bạn muốn đánh giá.</p>';
});
document.addEventListener("click",event=>{
 if(event.target.closest("[data-review-login]"))authReturn="#danh-gia";
});
function lsHasShopOrder(user){
 return !!user&&(lsOnline?lsCloud.orders:lsRead("lsOrders:"+user.phone,[])).some(order=>order.status!=="cancelled");
}
function lsShopReviewSection(){
 const user=currentUser();
 const entries=lsReviewEntries(0);
 const average=entries.length?(entries.reduce((sum,entry)=>sum+entry.stars,0)/entries.length).toFixed(1):"";
 const score=entries.length?'<p><b>'+average+'/5 sao</b> · '+entries.length+' đánh giá cửa hàng</p>':"";
 const form=!user?'<p><a class="btn-solid" href="#login" data-review-login>Đăng nhập để đánh giá cửa hàng</a></p>':!lsHasShopOrder(user)?'<p>Bạn có thể đánh giá cửa hàng sau khi đặt hàng.</p>':lsReviewForm({id:0},true);
 return '<section class="ls-review-composer" aria-labelledby="ls-shop-review-title"><h3 id="ls-shop-review-title">Đánh giá cửa hàng Little Steps</h3><p>Chia sẻ trải nghiệm về đóng gói, giao hàng và hỗ trợ của cửa hàng.</p>'+form+score+lsReviews(0)+'</section>';
}
function lsReviewForm(p,shop=false){
 const user=currentUser();
 if(!user)return '<p><a href="#login">Đăng nhập</a> để đánh giá sản phẩm đã đặt mua.</p>';
 if(!(shop?lsHasShopOrder(user):lsPurchased(user,p)))return '<p>Bạn có thể đánh giá sau khi hoàn tất đặt món này.</p>';
 const saved=lsOnline?lsCloud.mine.find(review=>review.productId===p.id):lsReviewEntries(p.id).find(review=>review.account===user.phone);
 return '<form class="ls-review-form" data-ls-review="'+p.id+'"><label>Số sao <select name="stars" required>'+
 [5,4,3,2,1].map(stars=>'<option value="'+stars+'" '+(saved?.stars===stars?'selected':'')+'>'+stars+' sao</option>').join("")+
 '</select></label><label>Trải nghiệm của bạn<textarea name="review" required maxlength="1000" rows="4" placeholder="'+(shop?'Bạn thấy đóng gói, giao hàng hoặc hỗ trợ của Little Steps thế nào?':'Bé chơi thế nào? Bạn thích điểm gì hoặc thấy điểm nào cần cải thiện?')+'">'+escHtml(saved?.text||"")+'</textarea></label><button class="btn-solid">'+(saved?"Cập nhật đánh giá":"Gửi đánh giá")+'</button><p role="status" class="ls-review-status"></p></form>';
}
document.addEventListener("submit",async event=>{
 const form=event.target;
 if(!form.matches("[data-ls-review]"))return;
 event.preventDefault();
 const user=currentUser(), shop=form.dataset.lsReview==="0", product=shop?{id:0}:findProduct(form.dataset.lsReview);
 if(!(shop?lsHasShopOrder(user):lsPurchased(user,product)))return;
 const stars=Number(form.elements.stars.value), text=form.elements.review.value.trim();
 const status=form.querySelector(".ls-review-status");
 if(!Number.isInteger(stars)||stars<1||stars>5||!text||text.length>1000){status.textContent="Vui lòng chọn số sao và nhập nhận xét.";return;}
 const entries=(lsOnline?[]:lsRead("lsProductReviews",[])).filter(review=>review.productId!==product.id||review.account!==user.phone);
 const name=user.email?"Phụ huynh Little Steps":user.name;
 try{
  if(lsOnline){await lsApi("reviews",{productId:product.id,stars,text});await lsCloudRefresh();}else localStorage.setItem("lsProductReviews",JSON.stringify([{productId:product.id,account:user.phone,name,stars,text},...entries]));
 }catch{
  status.textContent="Chưa lưu được đánh giá. Bạn thử lại nhé.";
  return;
 }
 if(!form.isConnected)return;
 const summary=document.getElementById("danh-gia").contains(form);
 if(summary)lsRenderPage("danh-gia",shop?undefined:product.id);else renderProduct(product);
 const updated=document.querySelector((summary?"#danh-gia":"#product")+" [data-ls-review=\""+product.id+"\"] .ls-review-status");
 updated.textContent="Đã lưu đánh giá của bạn.";
 updated.tabIndex=-1;
 updated.focus({preventScroll:true});
});
function lsSafety(p){
 const infant=p.age.includes(1);
 const specific=infant
  ?"Kiểm tra thân đồ chơi, đường may và các phần gắn kèm. Nếu vải rách, chỉ bung, lộ phần ruột hoặc có chi tiết lỏng, cất món đồ chơi ngay. Chỉ cho bé chơi khi có người lớn ở cạnh và quan sát liên tục."
  :"Trước và sau khi chơi, kiểm tra các bộ phận có thể rời ra, cạnh bị sứt hoặc mảnh gãy. Thu gom đủ chi tiết sau mỗi lượt chơi và cất bộ đồ chơi ở nơi em nhỏ không tự lấy được.";
 return '<aside class="ls-safety"><h4>Lưu ý khi chơi an toàn</h4><p>Ba mẹ đối chiếu độ tuổi, cảnh báo và cách sử dụng trên nhãn hoặc bao bì. '+specific+'</p><p>Trẻ dưới 3 tuổi không được chơi với đồ có chi tiết nhỏ hoặc dễ tách rời vì các chi tiết có thể gây hóc, nghẹt thở nếu trẻ đưa vào miệng. Dọn bỏ túi và màng bọc trước khi đưa đồ chơi cho bé. Với hộp quà, kiểm tra độ tuổi và cảnh báo của từng món bên trong.</p><a href="https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Toys?language=en">Tham khảo hướng dẫn an toàn đồ chơi của CPSC</a></aside>';
}
function lsRelated(p){
 const items=products.filter(item=>!item.gift&&item.visible!==false&&item.id!==p.id&&item.age.some(age=>p.age.includes(age))).slice(0,3);
 return items.length?'<div class="box pd-section"><h3>BA MẸ CÓ THỂ THÍCH</h3><div class="ls-related">'+items.map(item=>'<a href="#product-'+item.id+'">'+visual(item,"thumb")+'<b>'+escHtml(item.name)+'</b><span>'+money(item.price)+'</span></a>').join("")+'</div></div>':"";
}
function lsRead(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
}
function lsSaveOrder(user,code,total,method,items){
 if(!user)return;
 const key="lsOrders:"+user.phone;
 const orders=lsRead(key,[]);
 if(!orders.some(order=>order.code===code)){
  localStorage.setItem(key,JSON.stringify([{code,total,method,items,date:new Date().toISOString()},...orders]));
 }
}
function lsRenderPage(id,selectedId){
 if(id==="danh-gia"){
  document.getElementById(id).innerHTML='<div class="box pd-section"><h2>Đánh giá sản phẩm</h2><section class="ls-review-composer" aria-labelledby="ls-review-title"><h3 id="ls-review-title">Viết đánh giá</h3>'+lsReviewComposer(selectedId)+'</section><h3>Nhận xét của khách hàng</h3>'+(lsOnline&&lsCloud.reviewError?'<p>Chưa tải được đánh giá. Ba mẹ thử tải lại trang nhé.</p>':lsReviews())+lsShopReviewSection()+lsSampleReviewSection()+'<a href="#explore">Khám phá đồ chơi →</a></div>';
 }
 if(id==="don-hang"){
  const user=currentUser();
  const orders=user?(lsOnline?lsCloud.orders:lsRead("lsOrders:"+user.phone,[])):[];
  document.getElementById(id).innerHTML='<div class="box pd-section"><h2>Đơn hàng của tôi</h2>'+(user?(orders.map(order=>'<article class="ls-review"><b>'+escHtml(order.code)+'</b><p>'+escHtml(new Date(order.date).toLocaleString("vi-VN"))+' · '+money(order.total??order.subtotal)+' · '+(lsOnline?lsStatus[order.status]+" · "+lsPaymentLabel(order.method):(order.method==="qr"?"Chuyển khoản":"Thanh toán khi nhận hàng"))+'</p><ul>'+order.items.map(item=>'<li>'+escHtml(item.name)+' × '+item.qty+(item.id? ' · <a href="#product-'+item.id+'">Đánh giá sản phẩm</a>':"")+'</li>').join("")+'</ul></article>').join("")||'<p>Chưa có đơn hàng trên trình duyệt này.</p>'):'<p><a href="#login">Đăng nhập</a> để xem đơn đã lưu.</p>')+'</div>';
 }
}
const lsEmailForm='<form id="lsEmailForm" class="ls-email"><h3 id="lsEmailTitle">Đăng nhập bằng email</h3><p>'+(lsOnline?'Tài khoản dùng để xem đơn và gửi đánh giá.':'Tài khoản demo lưu trên trình duyệt. Dùng dữ liệu thử.')+'</p><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Mật khẩu<input name="password" type="password" minlength="8" required autocomplete="current-password"></label><div class="ls-email-actions"><button class="btn-solid" id="lsEmailSubmit" type="submit" value="login">Đăng nhập</button><button class="btn-outline" type="button" data-ls-auth-mode>Tạo tài khoản</button></div><p role="status" id="lsEmailStatus"></p></form>';
async function lsPassword(password,salt){
 const encoder=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:200000,hash:"SHA-256"},key,256);
 return Array.from(new Uint8Array(bits),byte=>byte.toString(16).padStart(2,"0")).join("");
}
document.addEventListener("submit",async event=>{
 if(event.target.id!=="lsEmailForm")return;
 event.preventDefault();
 const form=event.target, status=document.getElementById("lsEmailStatus");
 const email=form.elements.email.value.trim().toLowerCase(), password=form.elements.password.value;
 const key="email:"+email, register=document.getElementById("lsEmailSubmit").value==="register";
 const users=getUsers(), account=Object.hasOwn(users,key)?users[key]:null;
 const buttons=form.querySelectorAll("button");
 buttons.forEach(button=>button.disabled=true);
 try{
  if(lsOnline){await lsCloudAuth(email,password,register);return;}
  if(register){
   if(account){status.textContent="Email này đã có tài khoản.";return;}
   const salt=crypto.randomUUID(), hash=await lsPassword(password,salt);
   const latest=getUsers();
   if(Object.hasOwn(latest,key)){status.textContent="Email này đã có tài khoản.";return;}
   latest[key]={name:email.split("@")[0],email,contactPhone:"",salt,hash};
   localStorage.setItem("lsUsers",JSON.stringify(latest));
  }else if(!account||!account.salt||await lsPassword(password,account.salt)!==account.hash){
   status.textContent="Email hoặc mật khẩu chưa đúng.";return;
  }
  localStorage.setItem("lsSession",key);
  shipInfo.name=currentUser().name;
  shipInfo.phone="";
  renderAuthArea();
  if(location.hash===(authReturn||"#"))showPage();
  else location.hash=authReturn||"#";
 }catch(error){
  status.textContent=lsOnline?(error instanceof TypeError?"Chưa kết nối được với Little Steps. Bạn thử lại nhé.":error.message):"Không lưu được tài khoản. Hãy mở bằng Live Server trên localhost.";
 }finally{
  buttons.forEach(button=>button.disabled=false);
 }
});
document.addEventListener("click",event=>{
 if(event.target.closest("[data-ls-policy]"))openPolicy();
 const toggle=event.target.closest("[data-ls-auth-mode]");
 if(!toggle)return;
 const button=document.getElementById("lsEmailSubmit");
 const registering=button.value==="login";
 button.value=registering?"register":"login";
 button.textContent=registering?"Đăng ký":"Đăng nhập";
 toggle.textContent=registering?"Quay lại đăng nhập":"Tạo tài khoản";
 document.getElementById("lsEmailTitle").textContent=registering?"Đăng ký bằng email":"Đăng nhập bằng email";
 document.getElementById("lsEmailStatus").textContent="";
 toggle.form.elements.password.autocomplete=registering?"new-password":"current-password";
});
const contactNode = document.getElementById("lsContact");
const contactItems = [
 { label:"Shopee", key:"shopee", icon:"S" },
 { label:"Facebook", key:"facebook", icon:"f" },
 { label:"Email", key:"email", icon:"✉" }
];
for(const {label,key,icon} of contactItems){
 const value=lsContact[key];
 const item=document.createElement(value?"a":"span");
 item.className="ls-contact-icon ls-contact-"+key;
 item.setAttribute("aria-label",value?label:label+" · Sắp cập nhật");
 item.title=value?label:label+" · Sắp cập nhật";
 const symbol=document.createElement("span");
 symbol.setAttribute("aria-hidden","true");
 symbol.textContent=icon;
 item.append(symbol);
 if(value){
  item.href=key==="email"?"mailto:"+value:value;
 }else{
  item.setAttribute("role","img");
 }
 contactNode.append(item);
}