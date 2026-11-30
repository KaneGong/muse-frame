window.__ModuleLoader__.load({
  id: 'muse-frame-shot-planner',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const service = 'museFrameStudio';
    const pkg = 'muse-frame-shot-planner';
    const panel = 'muse-frame.studio';

    function Icon() {
      return h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,'aria-hidden':true},
        h('path',{d:'M3 7h4l1.6-2h6.8L17 7h4v13H3z',strokeLinejoin:'round'}),
        h('circle',{cx:12,cy:13,r:3.5}));
    }

    function Studio({api}) {
      const [status, setStatus] = React.useState({phase:'preparing'});
      const [attempt, retry] = React.useReducer(n => n + 1, 0);
      React.useEffect(() => {
        let live = true;
        let timer;
        const poll = async first => {
          try {
            const response = first ? await api.open() : await api.state();
            if (!response.ok) throw response.error;
            const result = response.value;
            if (!['preparing','ready','failed'].includes(result?.phase)) throw Error('工作台返回了未知的启动状态。');
            if (!live) return;
            if (result.phase === 'ready' && !/^http:\/\/127\.0\.0\.1:\d+\/$/.test(result.url))
              throw Error('工作台地址无效。');
            setStatus(previous => previous.phase === result.phase && previous.url === result.url && previous.message === result.message ? previous : result);
            if (result.phase === 'preparing') timer = setTimeout(() => poll(false), 900);
            else if (result.phase === 'ready') timer = setTimeout(() => poll(false), 5000);
          } catch (error) {
            if (live) setStatus({phase:'failed',message:error.message || '暂时无法连接工作台。'});
          }
        };
        setStatus({phase:'preparing'});
        poll(true);
        return () => { live = false; clearTimeout(timer); };
      },[api,attempt]);
      if (status.phase === 'ready') {
        return h('iframe',{title:'Muse Frame 摄影工作台',src:status.url,
          style:{display:'block',width:'100%',height:'100%',flex:'1 1 auto',minHeight:0,border:0},
          allow:'clipboard-write',referrerPolicy:'no-referrer',
          sandbox:'allow-same-origin allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox'});
      }
      return h('section',{style:{margin:'auto',padding:28,maxWidth:540}},
        h('h1',null,'Muse Frame'),
        h('p',{role:'status'},status.phase === 'failed' ? status.message :
          '正在准备摄影工作台。首次打开需要校验并展开运行文件。'),
        status.phase === 'failed' && h('button',{onClick:retry},'重试'));
    }

    return {
      inject:['slots','remote'],
      async apply(ctx) {
        const descriptors = ['open','state'].map(method => ({
          id:pkg+'#'+service+'/'+method, service, namespace:service, method,
          invocation:{kind:'direct'},parameters:[],result:{mode:'src-json'},
        }));
        const release = await ctx.remote.$mount({package:pkg,descriptors});
        ctx.effect(() => () => release());
        ctx.inject(['remote.museFrameStudio','slots'], child => {
          const api = child.remote.museFrameStudio;
          child.slots.inject('main',() => child.slots.register({
            name:'main',key:panel,inject:() => ({api}),
          },Studio));
          child.slots.inject('sidebar.panellist',() => child.slots.register({
            name:'sidebar.panellist',id:panel,order:15,label:'Muse Frame',
          },Icon));
        });
      },
    };
  },
});
