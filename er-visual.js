window.illustrateER=prose=>{
 const examples=[
 ['DONG_PHIM','PHIM','ma_phim','ten_phim','DIEN_VIEN','ma_dv','ten','N','M','ngay_ky_hop_dong',['ma_phim','ma_dv','ngay_ky_hop_dong'],[['P01','DV01','12/03/2025'],['P01','DV02','15/03/2025'],['P02','DV01','07/06/2025']],'P01 có hai diễn viên. DV01 đóng hai phim. Mỗi dòng biểu diễn một cặp phim và diễn viên.','Tạo bảng DONG_PHIM với khóa chính ghép (ma_phim, ma_dv). Hai cột cũng là khóa ngoại. Ngày ký phụ thuộc vào cả cặp. Tổng số diễn viên của P01 tính từ hai dòng có mã P01.'],
 ['MUON','DOC_GIA','ma_dg','ten','SACH','ma_sach','ten_sach','1','N','ngay_muon',['ma_sach','ma_dg','ngay_muon'],[['S01','DG01','02/05/2025'],['S02','DG01','04/05/2025'],['S03','NULL','NULL']],'DG01 đang mượn hai cuốn. S03 còn trên kệ nên cả mã độc giả và ngày mượn đều để NULL.','Nếu mỗi mã sách chỉ một bản vật lý và chỉ xét hiện tại, đặt khóa ngoại ma_dg và ngay_muon ở SACH. Để lưu lịch sử, dùng bảng LUOT_MUON(ma_luot, ma_sach, ma_dg, ngay_muon, ngay_tra). Khi có nhiều bản của một đầu sách, dùng mã bản sao cho từng lượt.']
 ];
 for(const [rel,a,id,attr,b,id2,attr2,m,n,field,cols,rows,desc,note] of examples){
 const hit=[...prose.querySelectorAll('li')].reverse().find(l=>l.textContent.includes(field)&&l.textContent.includes(rel)&&l.textContent.includes('Liên kết'));
 if(!hit)continue;
 const box=document.createElement('figure');box.className='erLesson';
 box.innerHTML=`<figcaption>Liên kết ${m} ∶ ${n} <span>${rel}</span></figcaption>
 <div class="erRow"><strong>${a}<small><u>${id}</u><br>${attr}</small></strong><b>${m}</b><em>${rel}<small>${field}</small></em><b>${n}</b><strong>${b}<small><u>${id2}</u><br>${attr2}</small></strong></div>
 <p>${desc}</p><div style="overflow:auto"><table><thead><tr>${cols.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <details open><summary>Chuyển sang bảng quan hệ</summary>${note}</details>`;
 hit.append(box);
 }
};
