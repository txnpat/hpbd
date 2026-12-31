/* Dữ liệu của trang sinh nhật được gom tại đây để dễ cá nhân hóa. */
window.BIRTHDAY_CONFIG = Object.freeze({
  /* Thay các giá trị mẫu này bằng thông tin của người nhận. */
  recipientName: "HUY HOÀNG",
  age: 18,
  birthdayDate: "31/12",
  pageTitle: "Happy Birthday, HUY HOÀNG!",

  /* Các câu ngắn được dùng lần lượt cho hiệu ứng gõ chữ. */
  wishes: [
    "Chúc em luôn bình an và hạnh phúc.",
    "Mong mọi ước mơ của em đều thành hiện thực.",
    "Chúc em tuổi mới có thật nhiều tiếng cười và sự yêu thương.",
    "Mỗi ngày đều có một điều nhỏ khiến em mỉm cười."
  ],

  /* Để image rỗng nếu chưa có ảnh; thẻ sẽ dùng hình minh họa dự phòng. */
  memories: [
    {
      image: "./assets/images/4.jfif",
      title: "Quá là dễ thương luôn",
      date: "",
      caption: "Mong ngày nào của em cũng có một nụ cười như này nhé."
    },
    {
      image: "./assets/images/3.jfif",
      title: "Tấm này thì đẹp trai",
      date: "",
      caption: "Chúc em lúc nào cũng rạng rỡ như này nha."
    },
    {
      image: "./assets/images/5.jfif",
      title: "siêu cấp đẹp trai",
      date: "",
      caption: "Anh mong em luôn vui vẻ và hạnh phúc, luôn là chính mình và tự hào về những gì mình đã trải qua."
    },
    {
      image: "./assets/images/1.jfif",
      title: "Tấm này cũng đáng yêu quá đi",
      date: "",
      caption: "Anh muốn ngắm em cười thật nhiều, thật nhiều nha."
    }
  ],

  /* Mỗi phần tử là một đoạn riêng để lần lượt hiện như thư đánh máy. */
  letterParagraphs: [
    "Happy birthday! Anh mong tuổi mới sẽ mang đến cho em thật nhiều ngày bình yên, những niềm vui bất ngờ và những điều khiến em mỉm cười từ tận đáy lòng.",
    "Cảm ơn em vì đã luôn là một người thật đặc biệt — dịu dàng, chân thành và đem đến sự ấm áp cho những người bên cạnh. Mong rằng mọi yêu thương em trao đi sẽ quay về với em theo những cách đẹp đẽ nhất.",
    "Hãy cứ đi theo nhịp của riêng mình, tin vào những điều em đang ấp ủ và đừng quên tự hào về tất cả những gì mình đã đi qua. Dù hôm nay hay bất kỳ ngày nào khác, em luôn xứng đáng được yêu thương và nâng niu.",
    "Chúc em có một ngày sinh nhật ngập tràn tiếng cười."
  ],
  letterSignature: "Your love",

  /* Đường dẫn nhạc có thể thay bằng tệp MP3 của riêng bạn. */
  music: {
    title: "Birthday · Instrumental",
    src: "./assets/music/Happy Birthday To You.mp3"
   
  }
});
