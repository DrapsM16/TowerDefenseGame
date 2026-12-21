from coop import room_request
def call(who,route,**args):
    return room_request(dict(id=who,display=who),route,dict(code=code,**args))
code=None
code=call('h','create',map=0,target=100)[1]['code']
assert call('g','join')[0]==200
assert call('h','start')[0]==200
def send(key='test-command-001',amount=50):
    return call('g','command',requestId=key,command=dict(action='send',recipient='h',amount=amount))
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as pool:
    replies=list(pool.map(lambda _:send(),range(4)))
print(replies)
assert all(r==(200,dict(queued=1)) for r in replies)
assert len(call('h','sync')[1]['commands'])==1
assert call('h','sync',ack=1)[1]['commands']==[]
assert call('g','join')[0]==200
assert send()==replies[0] and not call('h','sync')[1]['commands']
assert send(amount=60)[0]==409
assert send('test-command-002')[1]['queued']==2
assert call('g','command',match=2,command={'action':'sell'})[0]==409
assert call('g','command',command={'action':'sell'})[1]['queued']==3

