// Blog posts, newest first. "body" is HTML; put pictures in ./img/blog and use require() for them.
// "updated" is the day the text last changed. "cover" is the picture on the blog page. Optional: "searchTitle" and "searchDesc" are the texts for search engines, "projects" lists project ids to link below the post.
const posts = [
  {
    id: "life-after-bangkit",
    title: "Life After Bangkit",
    date: "2023-05-25",
    updated: "2026-12-28",
    cover: require("./img/blog/life-after-bangkit-1.webp"),
    summary: "How Bangkit Academy shaped my path as an Android developer.",
    searchTitle: "Life After Bangkit Academy: Becoming an Android Developer",
    searchDesc: "What came after Bangkit 2022: Associate Android Developer certification, a mobile developer internship, and mentoring 25 Bangkit students in 2023.",
    projects: ["narasource", "wastecreative"],
    body: `
      <h3 id="heading-introduction">Introduction:</h3>
      
<p>Graduating from Bangkit Academy 2022 was a significant milestone in my life. The program not only provided me with valuable experience but also equipped me with new knowledge and skills that have transformed my career aspirations. In this blog post, I want to share my story after graduating from Bangkit Academy and how it has shaped my journey toward becoming an Android developer.</p>
      
<p><img src="${require("./img/blog/life-after-bangkit-1.webp")}" alt="Bangkit certificate of completion next to a class and the capstone app" width="1400" height="787"></p>
      
<p>Gaining Experience and New Skills:</p>
      
<p>During my time at Bangkit Academy, I had the opportunity to learn and develop various skills, including soft skills, Android development, and English proficiency. This comprehensive training prepared me to face the challenges of the industry and provided valuable insights into the future of technology. The academy gave me a solid foundation and made me more confident in navigating my career path.</p>
      
<hr />
      
<h3 id="heading-building-a-career-as-an-android-developer">Building a Career as an Android Developer:</h3>
      
<p><img src="${require("./img/blog/life-after-bangkit-2.webp")}" alt="Associate Android Developer and Dicoding Android Developer Expert certificates" width="1400" height="787"></p>
      
<p>One of the significant achievements I gained from Bangkit Academy was acquiring the Google Associate Android Developer certification and Expert class by Dicoding. These certifications served as a testament to my expertise in Android development and opened doors to exciting opportunities.</p>
      
<p><img src="${require("./img/blog/life-after-bangkit-3.webp")}" alt="Internship certificate, the Narasource app and the internship team" width="1400" height="787"></p>
      
<p>After completing the Bangkit 2022 program, I was accepted as a Mobile Developer Intern position at PT Media Kreasi Abadi in Balikpapan (Aug - Dec 2022) which is part of the Kampus Merdeka program. During my internship, I had the opportunity to work on various projects and learn from experienced developers. This internship not only allowed me to apply my newfound skills but also helped me prepare for my future as an Android developer.</p>
      
<hr />
      
<h3 id="heading-contributing-to-the-community">Contributing to the Community:</h3>
      
<p><img src="${require("./img/blog/life-after-bangkit-4.webp")}" alt="Weekly consultation boards and online class sessions" width="1400" height="787"></p>
      
<p>The knowledge I gained during my time at Bangkit Academy empowered me to make a difference in my community. As a result, I joined GDSC Universitas Lambung Mangkurat as part of the Android Core Team. This role allowed me to continue expanding my skills while contributing to the community. It was a fulfilling experience to share my knowledge and help others on their own journey in technology.</p>
      
<p>Currently, I have once again joined Bangkit Academy. However, this time I have been entrusted with the role of being a mentor in the Mobile Developer learning path for Bangkit 2023 Batch 1, where I will be guiding 25 students on their journey. It is a great honor to be able to share my experiences, knowledge, and skills with aspiring future developers. This opportunity allows me to give back to the community and support the next generation of Android developers.</p>
      
<hr />
      
<h3 id="heading-conclusion">Conclusion:</h3>
      
<p>It has been an exciting journey filled with growth and new opportunities after Bangkit Academy. But, my journey doesn't end here. I will continue to strive to develop myself and achieve even more in the world of technology. I am grateful for the invaluable experience and knowledge gained through Bangkit Academy, and I look forward to continuing my growth in the industry.</p>
      
<h3 id="heading-how-to-join">How to join?</h3>
      
<p>This year (2023), Bangkit is currently opening applications for its Bangkit 2023 batch 2 program. Don't wait any longer, register yourself now and embark on an incredible journey of learning, growth, and career development. Don't miss out on this chance to take your career to new heights. Register now here: <a target="_blank" href="https://g.co/bangkit">g.co/bangkit</a> and unlock your potential with Bangkit Academy!</p>
      
<p>#LifeAfterBangkit #BangkitAcademy</p>
    `,
  },
];

export default posts;
