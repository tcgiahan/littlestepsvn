/* =====================================================================
   DANH SÁCH SẢN PHẨM LITTLE STEPS
   ---------------------------------------------------------------------
   ⚠️ Cần thay trước khi bán thật:
   - price   : đang là GIÁ TẠM.
   - ratings : số lượt đánh giá theo [5 sao, 4 sao, 3 sao, 2 sao, 1 sao] -> DỮ LIỆU MẪU.
   - sold    : số lượt đã bán -> DỮ LIỆU MẪU.
     Điểm sao trung bình được tự tính từ "ratings", không cần nhập.
   - img     : bỏ ảnh vào thư mục images/ đúng tên file bên dưới là ảnh tự hiện.
               Chưa có file ảnh thì trang hiện biểu tượng (emoji) thay thế.
   age (dùng cho bộ lọc): 1 = 0-1 tuổi, 2 = 1-2 tuổi, 3 = 2-3 tuổi, 4 = 4-5 tuổi
   ===================================================================== */
const products = [
 // isNew:true -> hiện nhãn "NEW" trên khung sản phẩm. Nhãn "BEST" tự gắn cho món có "sold" cao nhất.
 {id:13,name:"Bóng vải cầu vồng",img:"images/bong-vai-cau-vong.png",emoji:"🌈",bg:"#FFB7C5",isNew:true,
  age:[1],ageText:"0-1 tuổi",goals:["sensory","motor"],tags:["Giác quan","Vận động"],group:"",
  desc:"Giác quan & vận động.",price:149000,ratings:[86,12,3,1,0],sold:342,
  origin:"Việt Nam",weight:"120g",material:"Vải cotton, vải nỉ mềm, bông polyester",
  contents:"1 quả bóng vải nhiều màu, bên trong có phần tạo âm thanh được cố định kín.",
  usage:["Đưa bóng cho bé cầm, nắm và khám phá các màu sắc.","Lăn bóng nhẹ nhàng về phía bé để khuyến khích bé quan sát và với lấy.","Cùng bé chuyền bóng qua lại để rèn luyện khả năng phối hợp tay và mắt."],
  care:"Giặt nhẹ bằng tay với nước giặt dịu nhẹ, phơi nơi thoáng mát. Không sử dụng chất tẩy mạnh."},

 {id:5,name:"Tháp gỗ bo tròn bước đầu tiên",img:"images/thap-go-bo-tron.png",emoji:"🪵",bg:"#FFF0A6",
  age:[1],ageText:"0-1 tuổi",goals:["sensory","motor"],tags:["Giác quan","Vận động"],group:"Little Explorers",
  desc:"Little Explorers · Giác quan & vận động.",price:199000,ratings:[124,18,4,1,1],sold:518,
  origin:"Việt Nam",weight:"450g",material:"Gỗ cao su tự nhiên, sơn gốc nước an toàn",
  contents:"Bộ gồm các khối gỗ bo tròn với kích thước vừa tay bé, khuyến khích hoạt động nắm, xếp chồng, làm đổ và thử lại. Qua mỗi lần chơi, bé có cơ hội khám phá màu sắc, kích thước và sự cân bằng.",
  usage:["Cùng bé xếp khối từ lớn đến nhỏ.","Gọi tên màu sắc khi đưa từng khối.","Ba mẹ xếp tháp để bé thử làm đổ."],
  care:"Lau sạch bằng khăn mềm hơi ẩm, để khô tự nhiên. Tránh ngâm nước và bảo quản nơi khô ráo."},

 // HỘP QUÀ TỰ CHỌN (gift:true): ba mẹ tick các món muốn bỏ vào hộp, giá hộp = tổng giá các món đã chọn.
 // Không gắn tag, nhưng luôn hiện ở mọi bộ lọc. "price" = giá thấp nhất (hộp có 1 món rẻ nhất) -> hiện "Từ 149.000đ".
 {id:16,name:"Hộp quà cho bé",img:"images/hop-qua-tron-1-tuoi.png",emoji:"🎁",bg:"#FFB7C5",gift:true,
  age:[],ageText:"Mọi độ tuổi",goals:[],tags:[],group:"",
  desc:"Tự chọn đồ chơi, giấy gói, khắc tên & thiệp cho bé.",price:149000,ratings:[38,4,1,0,0],sold:97,
  origin:"Việt Nam",weight:"",material:"",contents:"",usage:[],care:""},

 {id:6,name:"Hộp thả hình khối vui",img:"images/hop-tha-hinh-khoi.png",emoji:"📦",bg:"#91D8F7",
  age:[2],ageText:"1-2 tuổi",goals:["logic"],tags:["Tư duy logic"],group:"Little Explorers",
  desc:"Little Explorers · Nhận biết hình dạng & tư duy logic.",price:249000,ratings:[97,21,5,2,0],sold:403,
  origin:"Việt Nam",weight:"550g",material:"Gỗ tự nhiên, sơn gốc nước, các khối hình bằng gỗ",
  contents:"Hộp gỗ với các lỗ hình và khối tương ứng, giúp bé làm quen với hình dạng, màu sắc và thao tác phân loại thông qua hoạt động tìm đúng vị trí để thả khối.",
  usage:["Để bé tự tìm vị trí phù hợp.","Gọi tên hình khi bé thả khối.","Giấu một khối và cùng bé tìm kiếm."],
  care:"Lau hộp và các khối gỗ bằng khăn ẩm, lau khô sau khi vệ sinh. Tránh để sản phẩm tiếp xúc lâu với nước."},

 {id:14,name:"Tháp xếp vòng sắc màu",img:"images/thap-xep-vong.png",emoji:"🍩",bg:"#A8E6CF",
  age:[2],ageText:"1-2 tuổi",goals:["logic","sensory"],tags:["Tư duy logic","Giác quan"],group:"",
  desc:"Tư duy logic & giác quan.",price:179000,ratings:[65,9,2,0,1],sold:276,
  origin:"Việt Nam",weight:"450g",material:"Gỗ cao su tự nhiên, sơn gốc nước an toàn",
  contents:"1 đế gỗ bo tròn, 1 trụ xếp vòng, 5 vòng gỗ với kích thước và màu sắc khác nhau.",
  usage:["Bắt đầu với 2-3 vòng lớn rồi tăng dần số lượng.","Hướng dẫn bé xếp các vòng vào trụ theo thứ tự từ lớn đến nhỏ.","Cùng bé gọi tên màu sắc và so sánh kích thước của từng vòng."],
  care:"Lau bằng khăn mềm hơi ẩm, sau đó lau khô. Không ngâm nước hoặc để đồ chơi ở nơi ẩm thấp."},

 {id:7,name:"Sách vải chạm",img:"images/sach-vai-cham.png",emoji:"📖",bg:"#FFB7C5",
  age:[2],ageText:"1-2 tuổi",goals:["sensory"],tags:["Giác quan"],group:"Little Explorers",
  desc:"Little Explorers · Ngôn ngữ & giác quan.",price:159000,ratings:[142,16,3,1,0],sold:621,
  origin:"Việt Nam",weight:"150g",material:"Vải cotton, vải nỉ mềm, bông polyester",
  contents:"Sách vải với các trang mô phỏng hoạt động thường ngày, kết hợp nhiều bề mặt và chi tiết tương tác để bé chạm, lật và khám phá. Sản phẩm tạo cơ hội để ba mẹ trò chuyện, đọc sách và tương tác cùng con.",
  usage:["Đọc tên sự vật và bắt chước âm thanh.","Hỏi bé vị trí các hình ảnh.","Kết hợp đọc sách vào thói quen trước giờ ngủ."],
  care:"Giặt nhẹ bằng tay với nước sạch và xà phòng dịu nhẹ. Phơi nơi thoáng mát, tránh ánh nắng gay gắt."},

 {id:8,name:"Bộ bếp gỗ nhỏ của bé",img:"images/bo-bep-go.png",emoji:"🍳",bg:"#A8E6CF",
  age:[3],ageText:"2-3 tuổi",goals:["creative"],tags:["Sáng tạo"],group:"Little Discovers",
  desc:"Little Discovers · Chơi nhập vai, ngôn ngữ & kỹ năng xã hội.",price:459000,ratings:[73,15,6,2,1],sold:254,
  origin:"Việt Nam",weight:"1.200g",material:"Gỗ cao su, ván MDF đạt chuẩn an toàn, sơn gốc nước",
  contents:"Bộ đồ chơi nhập vai gồm nồi, thìa và rau củ bằng gỗ, cho phép bé mô phỏng hoạt động nấu ăn và tương tác với những người xung quanh.",
  usage:["Cùng bé chuẩn bị một món ăn giả định.","Hỏi tên nguyên liệu và màu sắc.","Mời búp bê hoặc thú bông tham gia bữa ăn."],
  care:"Dùng khăn mềm lau sạch bề mặt, không sử dụng hóa chất tẩy rửa mạnh. Bảo quản ở nơi khô thoáng."},

 {id:9,name:"Nông trại xếp tầng",img:"images/nong-trai-xep-tang.png",emoji:"🐄",bg:"#FFF0A6",
  age:[3],ageText:"2-3 tuổi",goals:["logic","creative"],tags:["Tư duy logic","Sáng tạo"],group:"Little Discovers",
  desc:"Little Discovers · Động vật, tư duy không gian & sáng tạo.",price:289000,ratings:[58,11,3,1,0],sold:189,
  origin:"Việt Nam",weight:"650g",material:"Gỗ tự nhiên, sơn gốc nước, chi tiết trang trí bằng vải nỉ",
  contents:"Bộ gồm 6 con vật bằng gỗ có hình dáng bo tròn, có thể xếp chồng theo nhiều cách khác nhau. Bé được tự thử nghiệm cách sắp xếp, quan sát sự cân bằng và sáng tạo những mô hình riêng.",
  usage:["Thử xếp các con vật thành tháp.","Kể chuyện về một nông trại tưởng tượng.","Ghép tên con vật với âm thanh tương ứng."],
  care:"Lau từng chi tiết bằng khăn mềm, giữ các bộ phận khô ráo. Cất gọn vào hộp sau khi sử dụng."},

 {id:10,name:"Thẻ lật tìm bạn",img:"images/the-lat-tim-ban.png",emoji:"🃏",bg:"#FFB7C5",
  age:[3,5,4],ageText:"3-5 tuổi",goals:["memory"],tags:["Trí nhớ"],group:"Little Thinkers",
  desc:"Little Thinkers · Trí nhớ & khả năng tập trung.",price:159000,ratings:[91,14,4,1,1],sold:367,
  origin:"Việt Nam",weight:"200g",material:"Giấy carton cứng, giấy couche cán màng bảo vệ",
  contents:"Bộ 24 thẻ hình động vật dùng để chơi ghép cặp. Bé quan sát, ghi nhớ vị trí và tìm hai thẻ có hình ảnh giống nhau, qua đó luyện trí nhớ và khả năng tập trung.",
  usage:["Bắt đầu với 6 cặp thẻ rồi tăng dần số lượng.","Cùng bé tìm các cặp hình giống nhau.","Kể một câu chuyện ngắn về mỗi cặp thẻ."],
  care:"Tránh tiếp xúc với nước và thức ăn. Bảo quản trong hộp kín, nơi khô ráo để hạn chế cong, gãy thẻ."},

 {id:11,name:"Mê cung thử thách",img:"images/me-cung-thu-thach.png",emoji:"🌀",bg:"#91D8F7",
  age:[4],ageText:"4-5 tuổi",goals:["logic"],tags:["Tư duy logic"],group:"Little Creators",
  desc:"Little Creators · Tư duy logic & giải quyết vấn đề.",price:229000,ratings:[44,10,4,2,1],sold:158,
  origin:"Việt Nam",weight:"500g",material:"Gỗ MDF, thanh trượt kim loại không gỉ, sơn gốc nước",
  contents:"Bảng mê cung kết hợp các khối dẫn đường và thẻ thử thách theo mức độ, khuyến khích bé quan sát, thử nghiệm và tìm phương án đưa bi đến đích.",
  usage:["Cùng bé giải những thử thách đầu tiên.","Đặt câu hỏi gợi mở thay vì đưa đáp án.","Để bé tự thiết kế một thử thách cho ba mẹ."],
  care:"Lau bề mặt bằng khăn mềm, kiểm tra các chi tiết kim loại định kỳ. Tránh va đập mạnh và môi trường ẩm ướt."},

 {id:12,name:"Xưởng nhỏ của bé",img:"images/xuong-nho-cua-be.png",emoji:"🔨",bg:"#A8E6CF",
  age:[4],ageText:"4-5 tuổi",goals:["creative","motor"],tags:["Sáng tạo","Vận động"],group:"Little Creators",
  desc:"Little Creators · Sáng tạo & vận động tinh.",price:399000,ratings:[52,8,3,1,0],sold:203,
  origin:"Việt Nam",weight:"900g",material:"Gỗ cao su, gỗ MDF, nhựa ABS an toàn",
  contents:"Bộ hoạt động thủ công gồm đất nặn, que tạo hình, mắt trang trí và thẻ ý tưởng. Bé có thể tự do tạo hình nhân vật, đồ vật hoặc câu chuyện của riêng mình.",
  usage:["Tạo một nhân vật và cùng kể chuyện.","Làm một con vật từ đất nặn.","Chụp ảnh các tác phẩm để lưu giữ thành album sáng tạo của bé."],
  care:"Lau sạch các chi tiết bằng khăn ẩm, sắp xếp dụng cụ vào đúng vị trí sau khi chơi. Tránh để sản phẩm ở nơi ẩm thấp."},

 {id:15,name:"Bộ lắp ráp ngôi nhà tí hon",img:"images/ngoi-nha-ti-hon.png",emoji:"🏠",bg:"#FFF0A6",
  age:[4],ageText:"4-5 tuổi",goals:["creative","logic"],tags:["Sáng tạo","Tư duy logic"],group:"",
  desc:"Sáng tạo & tư duy logic.",price:349000,ratings:[61,12,2,1,0],sold:231,
  origin:"Việt Nam",weight:"850g",material:"Gỗ tự nhiên, sơn gốc nước an toàn",
  contents:"30 khối gỗ với nhiều hình dạng như hình vuông, hình chữ nhật, hình tam giác và các khối mái nhà.",
  usage:["Bắt đầu với những khối gỗ cơ bản như hình vuông và hình tam giác.","Hướng dẫn bé ghép các khối gỗ để tạo thành một ngôi nhà nhỏ.","Khuyến khích bé tự sáng tạo thêm cửa, mái nhà hoặc những công trình khác."],
  care:"Lau sạch bằng khăn mềm, tránh va đập mạnh. Phân loại và cất các khối gỗ vào hộp sau khi chơi."}
];

const lsExtra = [
 [1,"Khăn xúc giác","🧵",119000,"sensory"],[1,"Vòng vải cầm nắm","⭕",129000,"motor"],[1,"Bóng vải họa tiết","🟠",139000,"sensory"],
 [2,"Cốc xếp chồng","🥤",149000,"logic"],[2,"Bảng núm cầm","🧩",179000,"motor"],[2,"Đoàn tàu màu sắc","🚂",219000,"sensory"],
 [3,"Ghép hình vườn rau","🥕",189000,"logic"],[3,"Thẻ kể chuyện","📚",159000,"memory"],[3,"Bộ ghép mặt cười","🙂",199000,"creative"],
 [4,"Khối xây cầu","🌉",269000,"logic"],[4,"Bộ tạo hình khu vườn","🌱",249000,"creative"],[4,"Bảng đường đi","🛤️",239000,"motor"]
];
const lsGoalNames={sensory:"Giác quan",motor:"Vận động",logic:"Tư duy logic",memory:"Trí nhớ",creative:"Sáng tạo"};
const lsAgeLabels=["","0-1 tuổi","1-2 tuổi","2-3 tuổi","4-5 tuổi"];
lsExtra.forEach(([age,name,emoji,price,goal],index)=>products.push({
 id:100+index,name,img:"images/ls-toy-"+(100+index)+".png",price,age:[age],ageText:lsAgeLabels[age],goals:[goal],tags:[lsGoalNames[goal]],bg:"#FFF0A6",
 desc:lsGoalNames[goal]+" · Sản phẩm minh họa",ratings:[0,0,0,0,0],sold:0,weight:"100g",
 contents:"Thông tin sản phẩm minh họa, cần đối chiếu thông số trước khi đăng bán.",
 usage:["Ba mẹ làm mẫu một lượt, rồi dừng lại để bé thử theo nhịp của mình."]
}));
