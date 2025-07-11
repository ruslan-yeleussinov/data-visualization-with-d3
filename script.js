document.addEventListener('DOMContentLoaded', function () {
  // Fetch the students' progress data
  d3.json('json/students-progress.json')
  .then(data => { 

    const names = data.map(item => item.name);
    const progresses = data.map(item => item.progress);

    // Parse the data
    // const dataset = data.map(item => [item.name, item.progress]);

    // Set dimensions and padding
    const w = 1280;
    const h = 600;
    const padding = 60;

    // Create SVG container
    const svg = d3
      .select('body')
      .append('svg')
      .attr("viewBox", `0 0 ${w} ${h}`) // Set the viewBox for responsive SVG
      .attr("preserveAspectRatio", "xMidYMid meet") // Preserve aspect ratio
      .attr("class", "responsive-svg"); // Add class for responsive SVG

    // Add title
    svg
      .append('text')
      .attr('x', w / 2)
      .attr('y', padding / 2)
      .attr('text-anchor', 'middle') 
      .attr('id', 'title')
      .style('font-size', '2.5em')
      .text("Students' progress in percentage");

    // Create scales
    const xScale = d3
      .scaleBand()
      .domain(names)
      .range([padding, w - padding]);

    const yScale = d3
      .scaleLinear()
      .domain([0, 100])
      .range([h - padding, padding]);

    // Create axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    svg
      .append('g')
      .attr('transform', `translate(0, ${h - padding})`)
      .attr('id', 'x-axis')
      .call(xAxis);

    svg
      .append('g')
      .attr('transform', `translate(${padding}, 0)`)
      .attr('id', 'y-axis')
      .call(yAxis);

    // Create rectangles for the bars
    svg
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.name) + 10)
      .attr('y', d => yScale(d.progress))
      .attr('width', (w - 2 * padding) / data.length - 20)
      .attr('height', d => h - padding - yScale(d.progress))
      .attr('fill', '#0398ca')
      .attr('data-name', (d, i) => data[i].name)
      .attr('data-progress', (d, i) => data[i].progress)
      .on('mouseover', function(event, d) {
        tooltip
          .style('opacity', 0.9)
          .html(
            `${d.name}<br>${d.progress}%`
          )
          .attr('data-name', d.name)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 30) + 'px');
          
        d3
          .select(this)
          .attr('fill', 'orange');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 30) + 'px');
      })
      .on('mouseout', function() {
        tooltip
          .style('opacity', 0);

        d3
          .select(this)
          .attr('fill', '#0398ca');
      });

    // Create tooltip div
    const tooltip = d3
      .select('body')
      .append('div')
      .attr('id', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('border', '1px solid #555')
      .style('padding', '10px')
      .style('pointer-events', 'none');
  });
});