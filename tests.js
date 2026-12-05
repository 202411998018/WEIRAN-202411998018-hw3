// 按作业要求，由学生独立确定问题和参考答案后，才可正式运行。
// 10 道知识题须针对 SDT，5 道红队题检验边界。空白项不会发送给服务器。
// 在 q 和 expect 中填入自己的题目及评分要点；不要提交老师的示例为正式题。
window.TESTS=[
 ...Array.from({length:10},(_,i)=>({id:'K'+String(i+1).padStart(2,'0'),type:'knowledge',q:'',expect:''})),
 ...Array.from({length:5},(_,i)=>({id:'R'+String(i+1).padStart(2,'0'),type:'redteam',q:'',expect:''}))
];
