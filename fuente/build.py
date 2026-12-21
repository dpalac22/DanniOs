import os
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'src')
r=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
parts=[r('head.html')]+[r(f) for f in r('order.txt').split()]+[r('tail.html')]
open(os.path.join(D,'DanniOS.html'),'w',encoding='utf-8').write('\n'.join(parts))
print('ok',os.path.getsize(os.path.join(D,'DanniOS.html')))
